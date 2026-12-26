import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, BigButton } from '@core/components/ui';
import { returnToHome } from '@core/navigation/navigationHelpers';
import type { RootStackParamList } from '@core/navigation/types';
import { settleMissionCompletion } from '@core/profiles/profileSlice';
import { useAppDispatch, useAppSelector } from '@core/store/hooks';
import { setSoundEnabled } from '@core/store/settingsSlice';
import { useTheme } from '@core/theme';
import { EXPANSION_MISSIONS } from '../adventures/content/expansionMissions';
import { speakPrompt, stopSpeech } from '../mathIslands/audio/narration';
import { TouchControlsOverlay } from '../mathIslands/components/TouchControlsOverlay';
import { shuffleWithRng } from '../mathIslands/engine/seededRandom';
import { clearWorldInputs, createWorldInputState } from '../mathIslands/world/inputState';
import { MathIslandsCanvas } from '../mathIslands/world/MathIslandsCanvas';
import type { NearbyInteractable } from '../mathIslands/world/sceneGeometry';
import { course as wild } from '../science/plugin';
import { course as town } from '../socialScience/plugin';
import { matchCard, startMission, type Subject } from './model';

const stops = ['bb-1','bb-2','bb-3','oh-1','oh-2','oh-3','gg-1','gg-2','gg-3','pp-1','pp-2','pp-3'];
const bridge = [0,1,2].map(gapIndex => ({ gapIndex, laidCount:5, totalNeeded:5, repaired:true }));

export default function DiscoveryScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, Subject>) {
  const subject = route.name;
  const course = subject === 'Science' ? wild : town;
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const book = useAppSelector(s => s.discovery[subject]);
  const { reducedMotion, soundEnabled, activeProfileId, profilePhotoUris } = useAppSelector(s => s.settings);
  const profileId = activeProfileId ?? 'younger';
  const expansionAdvId = subject;
  const expansionDone = useAppSelector(
    s => s.profiles.profiles[profileId].adventures[expansionAdvId]?.completedMissions ?? [],
  );
  const expansionMissions = useMemo(
    () => EXPANSION_MISSIONS.filter(m => m.adventureId === expansionAdvId),
    [expansionAdvId],
  );
  const avatar = useAppSelector(s => s.mathIslands.avatar);
  const profilePhotoUri = profilePhotoUris?.[activeProfileId ?? 'younger'] ?? null;
  const graphics = useAppSelector(s => s.mathIslands.graphicsPreset);
  const inputRef = useRef(createWorldInputState());
  const focused = useIsFocused();
  const [nearby, setNearby] = useState<NearbyInteractable | null>(null);
  const [page, setPage] = useState<'world'|'map'|'play'|'star'>('world');
  const [miss, setMiss] = useState<number>();
  const active = course.missions.find(m => m.id === book.active);
  const next = active ?? course.missions.find(m => !book.completed[m.id]) ?? course.missions[0];
  const local = course.missions[stops.indexOf(nearby?.missionId ?? '')];
  const prompt = page === 'play' ? active?.clues[book.step] : undefined;
  const order = useMemo(() => shuffleWithRng(active?.cards.map((_, i) => i) ?? [], Math.random), [active]);
  const paused = page !== 'world' || !focused;
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page !== 'world') {
        setPage('world');
        return true;
      }
      clearWorldInputs(inputRef.current);
      stopSpeech();
      returnToHome(navigation);
      return true;
    });
    return () => sub.remove();
  }, [navigation, page]);
  const requested = route.params?.mission;
  const opened = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!requested || opened.current === requested) return;
    opened.current = requested;
    const target = course.missions.find(m => m.id === requested) ?? next;
    dispatch(startMission({subject, id:target.id}));
    setPage('play');
  }, [requested, course, next, subject, dispatch]);

  useEffect(() => {
    if (focused && prompt) speakPrompt(prompt, soundEnabled);
    return stopSpeech;
  }, [prompt, focused, soundEnabled]);

  function play(id: string) {
    clearWorldInputs(inputRef.current);
    setMiss(undefined);
    dispatch(startMission({subject, id}));
    setPage('play');
  }

  function choose(card: number) {
    if (!active) return;
    if (card !== book.step) {
      setMiss(card);
      speakPrompt(active.cards[card] + '. Try another! ' + prompt, soundEnabled);
      return;
    }
    setMiss(undefined);
    dispatch(matchCard({subject, id:active.id, card, time:new Date().toISOString()}));
    if (book.step === 2) {
      const completedAt = new Date().toISOString();
      dispatch(
        settleMissionCompletion({
          profileId,
          adventureId: expansionAdvId,
          missionId: active.id,
          attempt: {
            attemptKey: `${profileId}/${expansionAdvId}/${active.id}/${completedAt}`,
            adventureId: expansionAdvId,
            missionId: active.id,
            puzzleId: active.id,
            skillId: active.id,
            visitId: completedAt.slice(0, 10),
            band: 2,
            independent: miss === undefined,
            assistance: miss === undefined ? 'none' : 'hint',
            activeSeconds: 45,
            completedAt,
          },
          timestamp: completedAt,
        }),
      );
      setPage('star');
    }
  }

  const count = Object.keys(book.completed).length;
  return (
    <View style={{flex:1}}>
      <MathIslandsCanvas paused={paused} inputRef={inputRef} avatar={{ ...avatar, photoUri: profilePhotoUri ?? avatar.photoUri ?? null }}
        chosenRoofColor={subject === 'Science' ? 'sun' : 'berry'} bridgeGaps={bridge}
        repairedLandmarks={[]} festivalUnlocked={false} rewards={[]} plotPlacements={[]}
        graphicsPreset={graphics} reducedMotion={reducedMotion} onNearbyChange={setNearby}
        onExitHome={() => returnToHome(navigation)} />
      <TouchControlsOverlay inputRef={inputRef} disabled={paused} soundEnabled={soundEnabled}
        nearby={nearby && {...nearby, label:local ? 'Discover' : 'Map'}}
        onAction={() => local ? play(local.id) : setPage('map')}
        onHome={() => returnToHome(navigation)} menuLabel="Map" onOpenBuild={() => setPage('map')}
        onToggleSound={() => dispatch(setSoundEnabled(!soundEnabled))} />
      <SafeAreaView pointerEvents="box-none" edges={['bottom']} style={styles.footer}>
        <Pressable accessibilityRole="button" onPress={() => play(next.id)}
          style={[styles.launch,{backgroundColor:course.tint}]}>
          <AppText color="white" bold>{course.title} · ⭐ {count}</AppText>
          <AppText color="white">{active ? 'Resume' : 'Play'} · {next.title}</AppText>
        </Pressable>
      </SafeAreaView>
      <Modal transparent visible={page !== 'world'} onRequestClose={() => setPage('world')}
        supportedOrientations={['landscape','portrait']}>
        <SafeAreaView style={styles.shade}>
          <View style={[styles.panel,{backgroundColor:colors.bg}]}>
            <ScrollView key={page} contentContainerStyle={styles.content}>
              <View style={styles.row}>
                <BigButton label="Explore" variant="secondary" onPress={() => setPage('world')} />
                <AppText bold size={20}>{course.title} · ⭐ {count}/{course.missions.length}</AppText>
                {page !== 'map' && <BigButton label="Map" variant="secondary" onPress={() => setPage('map')} />}
              </View>
              {page === 'map' && <>
                <View style={styles.row}>
                  {course.missions.map(m => (
                    <Pressable key={m.id} accessibilityRole="button" onPress={() => play(m.id)}
                      style={[styles.tile,{backgroundColor:colors.card}]}>
                      <AppText size={28}>{book.completed[m.id] ? '⭐' : m.cards[0].split(' ')[0]}</AppText>
                      <AppText bold>{m.title}</AppText>
                    </Pressable>
                  ))}
                </View>
                <AppText bold size={16} style={{marginTop:8}}>Bonus Chapter (+5)</AppText>
                <View style={styles.row}>
                  {expansionMissions.map(em => {
                    const done = expansionDone.includes(em.missionId);
                    return (
                      <Pressable
                        key={em.missionId}
                        accessibilityRole="button"
                        onPress={() => {
                          setPage('world');
                          navigation.navigate('ExpansionMissions', {
                            adventureId: expansionAdvId,
                            missionId: em.missionId,
                          });
                        }}
                        style={[styles.tile,{backgroundColor:colors.card, borderColor:done ? '#16A34A' : course.tint}]}
                      >
                        <AppText size={24}>{done ? '⭐' : '✨'}</AppText>
                        <AppText bold>{em.title}</AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </>}
              {page === 'play' && active && prompt && <>
                <AppText semibold>{active.title} · {book.step + 1} / 3</AppText>
                <AppText size={22} bold style={{textAlign:'center'}}>{prompt}</AppText>
                <View style={styles.row}>
                  {order.map(i => (
                    <Pressable key={i} accessibilityRole="button" onPress={() => choose(i)}
                      style={[styles.tile,{backgroundColor:colors.card, borderColor:miss === i ? colors.warning : colors.border}]}>
                      <AppText size={40}>{active.cards[i].split(' ')[0]}</AppText>
                      <AppText size={18} bold>{active.cards[i].split(' ').slice(1).join(' ')}</AppText>
                    </Pressable>
                  ))}
                </View>
                {miss !== undefined && <AppText bold>Try another picture!</AppText>}
                {soundEnabled && <BigButton label="Hear it again" icon="volume-high" onPress={() => speakPrompt(prompt,true)} />}
              </>}
              {page === 'star' && <>
                <AppText size={52}>⭐</AppText>
                <AppText bold size={24}>{count === course.missions.length ? 'All stars collected!' : 'You solved all three clues!'}</AppText>
                <BigButton label={'Play · ' + next.title} onPress={() => play(next.id)} />
              </>}
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  footer:{position:'absolute',bottom:12,alignSelf:'center',maxWidth:'46%'},
  launch:{padding:14,borderRadius:20,alignItems:'center'},
  shade:{flex:1,backgroundColor:'#0B234A88',justifyContent:'center',padding:12},
  panel:{maxHeight:'100%',maxWidth:860,width:'100%',alignSelf:'center',borderRadius:24,overflow:'hidden'},
  content:{alignItems:'center',padding:18,gap:14},
  row:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',justifyContent:'center',gap:12},
  tile:{alignItems:'center',justifyContent:'center',padding:14,minHeight:86,minWidth:146,borderWidth:2,borderColor:'transparent',borderRadius:20},
});
