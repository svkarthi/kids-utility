import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import {
  getAsphaltTexture,
  getCementTexture,
  getSoilTexture,
  getTileTexture,
} from '@core/graphics/proceduralTextures';
import { VEHICLE_BY_ID } from '@core/rewards/catalogue';
import type { GraphicsPreset } from '@features/mathIslands/types';

import {
  CELL_WORLD_SIZE,
  GRID_SIZE,
  type YardRuntimeState,
} from '../engine/yardSimulation';

export type ConstructionYardSceneProps = {
  runtime: YardRuntimeState;
  vehicleColorHex?: string;
  reducedMotion: boolean;
  graphicsPreset: GraphicsPreset;
  onFirstFrame?: () => void;
};

export function ConstructionYardScene({
  runtime,
  vehicleColorHex,
  reducedMotion,
  onFirstFrame,
}: ConstructionYardSceneProps) {
  const { camera, scene } = useThree();
  const firstFrameRef = useRef(false);

  useEffect(() => {
    return () => {
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
    };
  }, [scene]);

  const { pose, save, mode } = runtime;
  const bodyColor =
    vehicleColorHex ?? VEHICLE_BY_ID[save.activeVehicleId]?.defaultColor ?? '#FACC15';
  const asphaltTex = useMemo(() => getAsphaltTexture(6, 1), []);
  const cementTex = useMemo(() => getCementTexture(3, 3), []);
  const soilTex = useMemo(() => getSoilTexture('#C27834', 1, 1), []);
  const sandTex = useMemo(() => getSoilTexture('#EAB308', 1, 1), []);
  const poolTileTex = useMemo(
    () => getTileTexture(save.houseTileColor ?? '#38BDF8', 2, 2),
    [save.houseTileColor],
  );

  useFrame((_, rawDelta) => {
    if (!firstFrameRef.current) {
      firstFrameRef.current = true;
      onFirstFrame?.();
    }
    const dt = Math.min(0.05, rawDelta);
    const lerp = reducedMotion ? 1 : Math.min(1, dt * 6);

    if (save.cameraMode === 'cabin') {
      // Cabin view: inside operator cab facing active tool (front or rear digger)
      const lookSign = mode === 'rear-digger' ? -1 : 1;
      const targetPos = new THREE.Vector3(pose.x, 1.85, pose.z);
      camera.position.lerp(targetPos, lerp);
      camera.lookAt(
        pose.x + Math.sin(pose.yaw) * 6 * lookSign,
        0.9,
        pose.z + Math.cos(pose.yaw) * 6 * lookSign,
      );
    } else {
      // Third-person follow view; flips cleanly to frame the rear digger when active
      const backDist = mode === 'rear-digger' ? 6.5 : -7.5;
      const targetPos = new THREE.Vector3(
        pose.x + Math.sin(pose.yaw) * backDist,
        5.2,
        pose.z + Math.cos(pose.yaw) * backDist,
      );
      camera.position.lerp(targetPos, lerp);
      camera.lookAt(pose.x, 1.0, pose.z);
    }
  });

  return (
    <>
      <color attach="background" args={['#BAE6FD']} />
      <hemisphereLight args={['#F0F9FF', '#78350F', 1.05]} />
      <directionalLight position={[12, 18, 10]} intensity={1.2} color="#FFFBEB" />

      {/* Solid yard base slab */}
      <mesh position={[0, -0.8, 0]}>
        <boxGeometry args={[20, 1.2, 20]} />
        <meshStandardMaterial color="#92400E" roughness={0.95} />
      </mesh>

      {/* Editable 8x8 height-grid terrain + compacted road tiles */}
      {save.heightGrid.map((h, idx) => {
        const gx = idx % GRID_SIZE;
        const gz = Math.floor(idx / GRID_SIZE);
        const wx = -7 + gx * CELL_WORLD_SIZE;
        const wz = -7 + gz * CELL_WORLD_SIZE;
        const isRoad = save.roadGrid[idx] === 1;
        const cellHeight = Math.max(0.25, 0.6 + h * 0.32);
        return (
          <mesh key={idx} position={[wx, cellHeight * 0.5 - 0.25, wz]}>
            <boxGeometry args={[CELL_WORLD_SIZE - 0.08, cellHeight, CELL_WORLD_SIZE - 0.08]} />
            {isRoad ? (
              <meshStandardMaterial map={asphaltTex} roughness={0.85} />
            ) : h > 0 ? (
              <meshStandardMaterial map={sandTex} roughness={0.9} />
            ) : h < 0 ? (
              <meshStandardMaterial color="#78350F" roughness={0.95} />
            ) : (
              <meshStandardMaterial map={soilTex} roughness={0.92} />
            )}
          </mesh>
        );
      })}

      {/* Waiting Dump Truck (visibly fills with soil!) */}
      <group position={[5.2, 0.45, -3.5]}>
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry args={[1.9, 0.7, 2.8]} />
          <meshStandardMaterial color="#EA580C" />
        </mesh>
        <mesh position={[0, 0.95, 1.0]}>
          <boxGeometry args={[1.6, 0.9, 1.0]} />
          <meshStandardMaterial color="#F97316" />
        </mesh>
        {save.truckSoil > 0 ? (
          <mesh position={[0, 0.72 + save.truckSoil * 0.06, -0.35]}>
            <boxGeometry args={[1.6, 0.25 + save.truckSoil * 0.1, 1.7]} />
            <meshStandardMaterial color="#FDE047" />
          </mesh>
        ) : null}
      </group>

      {/* Modular Tunnel Site (east edge) */}
      <group position={[-6.5, 0.8, -5.0]}>
        <mesh position={[0, 0.7, 0]}>
          <boxGeometry args={[3.2, 2.0, 2.6]} />
          <meshStandardMaterial color="#78716C" />
        </mesh>
        {save.tunnelSections > 0 ? (
          <mesh position={[0, 0.2, 0.9]}>
            <boxGeometry args={[1.6, 1.4, 1.2 + save.tunnelSections * 0.35]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        ) : null}
      </group>

      {/* Finished Playground landmark once stage 6 is reached */}
      {save.playgroundStage >= 6 ? (
        <group position={[-5.5, 0.3, 5.2]}>
          <mesh position={[-1, 1.1, 0]}>
            <boxGeometry args={[0.18, 2.2, 0.18]} />
            <meshStandardMaterial color="#EF4444" />
          </mesh>
          <mesh position={[1, 1.1, 0]}>
            <boxGeometry args={[0.18, 2.2, 0.18]} />
            <meshStandardMaterial color="#EF4444" />
          </mesh>
          <mesh position={[0, 2.2, 0]}>
            <boxGeometry args={[2.4, 0.2, 0.2]} />
            <meshStandardMaterial color="#FACC15" />
          </mesh>
        </group>
      ) : null}

      {/* Surrounding 3D Mini-Town (houses, trees, water tower & street lights that glow after electric work!) */}
      <group position={[0, 0, -10.8]}>
        {/* Town paved asphalt road with white dashed lane markings */}
        <mesh position={[0, -0.1, 1.2]}>
          <boxGeometry args={[22, 0.14, 2.4]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.85} />
        </mesh>
        {/* Town Houses */}
        {[
          { x: -6.5, wall: '#FEF3C7', roof: '#EF4444' },
          { x: -2.0, wall: '#DBEAFE', roof: '#2563EB' },
          { x: 2.5, wall: '#DCFCE7', roof: '#16A34A' },
          { x: 7.0, wall: '#FCE7F3', roof: '#DB2777' },
        ].map((th, i) => (
          <group key={i} position={[th.x, 0.9, -1.6]}>
            <mesh>
              <boxGeometry args={[2.6, 1.8, 2.2]} />
              <meshStandardMaterial color={th.wall} />
            </mesh>
            <mesh position={[0, 1.25, 0]}>
              <boxGeometry args={[2.9, 0.7, 2.5]} />
              <meshStandardMaterial color={th.roof} />
            </mesh>
            {/* Glowing window once electric work is done */}
            <mesh position={[0, 0.1, 1.12]}>
              <boxGeometry args={[0.85, 0.65, 0.08]} />
              <meshStandardMaterial
                color={(save.houseStage ?? 0) >= 4 ? '#FEF08A' : '#334155'}
                emissive={(save.houseStage ?? 0) >= 4 ? '#FACC15' : '#000000'}
                emissiveIntensity={(save.houseStage ?? 0) >= 4 ? 0.8 : 0}
              />
            </mesh>
          </group>
        ))}
        {/* Town Street Lamps (light up when electric work stage >= 4!) */}
        {[-4.5, 0.2, 4.8].map((lx, i) => {
          const lit = (save.houseStage ?? 0) >= 4 || (save.houseElectricDone ?? 0) > i;
          return (
            <group key={i} position={[lx, 0, 0.2]}>
              <mesh position={[0, 1.5, 0]}>
                <boxGeometry args={[0.16, 3.0, 0.16]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
              <mesh position={[0, 3.05, 0.2]}>
                <boxGeometry args={[0.45, 0.25, 0.45]} />
                <meshStandardMaterial
                  color={lit ? '#FEF08A' : '#94A3B8'}
                  emissive={lit ? '#FACC15' : '#000000'}
                  emissiveIntensity={lit ? 1.1 : 0}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Live 3D House, Pipe Trench, Electric Work, Cement Slab, Tiles & Swimming Pool Build Site */}
      <group position={[5.2, 0.25, 4.6]}>
        {/* Stage 0..1: Plot markers & cleared ground */}
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[4.4, 0.18, 4.2]} />
          <meshStandardMaterial color={(save.houseStage ?? 0) >= 1 ? '#D6D3D1' : '#A16207'} />
        </mesh>

        {/* Stage 2+: Dug pit / trench */}
        {(save.houseStage ?? 0) >= 2 || (save.houseDigScoops ?? 0) > 0 ? (
          <mesh position={[0, 0.02, 0.8]}>
            <boxGeometry args={[3.4, 0.16, 1.8]} />
            <meshStandardMaterial color="#451A03" />
          </mesh>
        ) : null}

        {/* Stage 2..4: Underground water & drain pipes laid in the trench */}
        {((save.housePipesLaid ?? 0) > 0 || (save.houseStage ?? 0) >= 3) && (save.houseStage ?? 0) < 5 ? (
          <>
            {Array.from({ length: Math.min(3, (save.houseStage ?? 0) >= 3 ? 3 : (save.housePipesLaid ?? 0)) }).map(
              (_, i) => (
                <mesh key={`pipe-${i}`} position={[-0.9 + i * 0.9, 0.18, 0.8]}>
                  <boxGeometry args={[0.28, 0.28, 1.6]} />
                  <meshStandardMaterial color={i === 1 ? '#F97316' : '#0284C7'} />
                </mesh>
              ),
            )}
          </>
        ) : null}

        {/* Stage 3+: Electric conduit & site power pole */}
        {(save.houseElectricDone ?? 0) > 0 || (save.houseStage ?? 0) >= 4 ? (
          <group position={[-2.0, 0, -1.6]}>
            <mesh position={[0, 1.2, 0]}>
              <boxGeometry args={[0.16, 2.4, 0.16]} />
              <meshStandardMaterial color="#1E293B" />
            </mesh>
            <mesh position={[0, 2.4, 0]}>
              <boxGeometry args={[0.42, 0.28, 0.42]} />
              <meshStandardMaterial
                color="#FEF08A"
                emissive="#FACC15"
                emissiveIntensity={1.0}
              />
            </mesh>
          </group>
        ) : null}

        {/* Stage 5+: Cement slab covering pipes & pool shell */}
        {(save.houseStage ?? 0) >= 5 ? (
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[4.2, 0.24, 4.0]} />
            <meshStandardMaterial map={cementTex} roughness={0.88} />
          </mesh>
        ) : null}

        {/* Stage 5..8: Laid Floor & Pool Tiles (glossy ceramic with grout!) */}
        {(save.houseTilesLaid ?? 0) > 0 || (save.houseStage ?? 0) >= 6 ? (
          <>
            {Array.from({
              length: Math.min(6, (save.houseStage ?? 0) >= 6 ? 6 : (save.houseTilesLaid ?? 0)),
            }).map((_, i) => (
              <mesh
                key={`tile-${i}`}
                position={[-1.2 + (i % 3) * 1.2, 0.28, 0.4 + Math.floor(i / 3) * 1.1]}
              >
                <boxGeometry args={[1.08, 0.08, 0.98]} />
                <meshStandardMaterial map={poolTileTex} roughness={0.28} metalness={0.1} />
              </mesh>
            ))}
          </>
        ) : null}

        {/* Stage 7+: Built 3D House (walls, door, windows, roof) */}
        {(save.houseStage ?? 0) >= 7 ? (
          <group position={[0, 1.15, -1.0]}>
            <mesh>
              <boxGeometry args={[3.4, 1.8, 1.8]} />
              <meshStandardMaterial color={save.houseWallColor ?? '#FFFBEB'} />
            </mesh>
            <mesh position={[0, 1.25, 0]}>
              <boxGeometry args={[3.7, 0.72, 2.1]} />
              <meshStandardMaterial color={save.houseRoofColor ?? '#EF4444'} />
            </mesh>
            {/* Front Door */}
            <mesh position={[0, -0.35, 0.92]}>
              <boxGeometry args={[0.62, 1.1, 0.08]} />
              <meshStandardMaterial color="#92400E" />
            </mesh>
            {/* Glowing Windows */}
            <mesh position={[-1.05, 0.15, 0.92]}>
              <boxGeometry args={[0.65, 0.55, 0.08]} />
              <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={0.65} />
            </mesh>
            <mesh position={[1.05, 0.15, 0.92]}>
              <boxGeometry args={[0.65, 0.55, 0.08]} />
              <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={0.65} />
            </mesh>
          </group>
        ) : null}

        {/* Stage 8: Sparkling Blue Swimming Pool Water + Ladder! */}
        {(save.houseStage ?? 0) >= 8 ? (
          <group position={[0, 0.34, 1.0]}>
            <mesh>
              <boxGeometry args={[3.4, 0.18, 1.75]} />
              <meshStandardMaterial
                color="#0EA5E9"
                emissive="#0284C7"
                emissiveIntensity={0.35}
                roughness={0.15}
              />
            </mesh>
            {/* Yellow pool ladder */}
            <mesh position={[1.4, 0.35, -0.5]}>
              <boxGeometry args={[0.12, 0.7, 0.45]} />
              <meshStandardMaterial color="#FACC15" />
            </mesh>
          </group>
        ) : null}
      </group>

      {/* Active Drivable Vehicle (JCB Backhoe, Construction Machines, or Roblox-Style Cars!) */}
      <group
        position={[pose.x, save.activeVehicleId === 'monster-truck' ? 0.78 : 0.45, pose.z]}
        rotation={[0, pose.yaw, 0]}
      >
        {/* Realistic Metallic Car / Machine Chassis */}
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry
            args={
              save.activeVehicleId === 'sports-car' || save.activeVehicleId === 'honda-city'
                ? [1.55, 0.46, 2.6]
                : save.activeVehicleId === 'school-bus' ||
                    save.activeVehicleId === 'fire-truck' ||
                    save.activeVehicleId === 'innova'
                  ? [1.62, 0.85, 3.05]
                  : [1.54, 0.65, 2.38]
            }
          />
          <meshStandardMaterial color={bodyColor} metalness={0.35} roughness={0.28} />
        </mesh>

        {/* Chrome Front Grille & Red Glowing Tail Lights */}
        <mesh position={[0, 0.34, 1.21]}>
          <boxGeometry args={[0.92, 0.28, 0.06]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.85} roughness={0.18} />
        </mesh>
        <mesh position={[-0.48, 0.42, -1.21]}>
          <boxGeometry args={[0.32, 0.16, 0.06]} />
          <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.85} />
        </mesh>
        <mesh position={[0.48, 0.42, -1.21]}>
          <boxGeometry args={[0.32, 0.16, 0.06]} />
          <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.85} />
        </mesh>

        {/* Thar 4x4 Rear-Mounted Spare Tire */}
        {save.activeVehicleId === 'thar' ? (
          <mesh position={[0, 0.56, -1.32]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.24, 14]} />
            <meshStandardMaterial color="#0F172A" roughness={0.85} />
          </mesh>
        ) : null}

        {/* XUV 700 / Innova / Nexon Roof Rails & Panoramic Sunroof */}
        {save.activeVehicleId === 'xuv700' ||
        save.activeVehicleId === 'innova' ||
        save.activeVehicleId === 'nexon' ? (
          <>
            <mesh position={[-0.58, 1.66, -0.1]}>
              <boxGeometry args={[0.08, 0.1, 1.4]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.2} />
            </mesh>
            <mesh position={[0.58, 1.66, -0.1]}>
              <boxGeometry args={[0.08, 0.1, 1.4]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.2} />
            </mesh>
          </>
        ) : null}

        {/* Cabin / Reflective Tinted Glass Windshield */}
        <mesh position={[0, save.activeVehicleId === 'sports-car' ? 0.78 : 1.05, -0.1]}>
          <boxGeometry
            args={
              save.activeVehicleId === 'sports-car'
                ? [1.3, 0.48, 1.25]
                : save.activeVehicleId === 'school-bus'
                  ? [1.52, 0.75, 2.7]
                  : [1.28, 0.92, 1.24]
            }
          />
          <meshStandardMaterial color="#0F172A" metalness={0.68} roughness={0.12} />
        </mesh>
        <mesh position={[0, save.activeVehicleId === 'sports-car' ? 1.06 : 1.56, -0.1]}>
          <boxGeometry
            args={
              save.activeVehicleId === 'school-bus'
                ? [1.56, 0.16, 2.8]
                : [1.38, 0.14, 1.32]
            }
          />
          <meshStandardMaterial color={bodyColor} />
        </mesh>

        {/* Sports Car Rear Spoiler */}
        {save.activeVehicleId === 'sports-car' ? (
          <mesh position={[0, 0.85, -1.18]}>
            <boxGeometry args={[1.5, 0.12, 0.32]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
        ) : null}

        {/* Police Cruiser Red/Blue Lightbar */}
        {save.activeVehicleId === 'police-car' ? (
          <>
            <mesh position={[-0.35, 1.72, -0.1]}>
              <boxGeometry args={[0.45, 0.2, 0.3]} />
              <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={1.2} />
            </mesh>
            <mesh position={[0.35, 1.72, -0.1]}>
              <boxGeometry args={[0.45, 0.2, 0.3]} />
              <meshStandardMaterial color="#3B82F6" emissive="#3B82F6" emissiveIntensity={1.2} />
            </mesh>
          </>
        ) : null}

        {/* Fire Truck Roof Ladder */}
        {save.activeVehicleId === 'fire-truck' ? (
          <mesh position={[0, 1.72, -0.35]}>
            <boxGeometry args={[0.55, 0.2, 2.4]} />
            <meshStandardMaterial color="#F8FAFC" />
          </mesh>
        ) : null}

        {/* Ice Cream Truck Giant Roof Cone */}
        {save.activeVehicleId === 'ice-cream-truck' ? (
          <group position={[0, 1.95, -0.1]}>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.5, 0.55, 0.5]} />
              <meshStandardMaterial color="#FDE68A" />
            </mesh>
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.68, 0.48, 0.68]} />
              <meshStandardMaterial color="#F472B6" />
            </mesh>
          </group>
        ) : null}

        {/* Cement Mixer Drum */}
        {save.activeVehicleId === 'concrete-mixer' ? (
          <mesh position={[0, 1.15, -0.75]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[1.15, 1.05, 1.45]} />
            <meshStandardMaterial color="#CBD5E1" />
          </mesh>
        ) : null}

        {/* Realistic Cylindrical Rubber Tires + Metallic Silver Alloy Rims */}
        {[
          [-0.86, save.activeVehicleId === 'monster-truck' ? -0.15 : 0.1, 0.82],
          [0.86, save.activeVehicleId === 'monster-truck' ? -0.15 : 0.1, 0.82],
          [-0.86, save.activeVehicleId === 'monster-truck' ? -0.15 : 0.16, -0.82],
          [0.86, save.activeVehicleId === 'monster-truck' ? -0.15 : 0.16, -0.82],
        ].map(([wx, wy, wz], i) => {
          const isMonster = save.activeVehicleId === 'monster-truck';
          const radius = isMonster ? 0.58 : i >= 2 ? 0.42 : 0.34;
          const width = isMonster ? 0.48 : 0.3;
          return (
            <group key={i} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
              <mesh>
                <cylinderGeometry args={[radius, radius, width, 16]} />
                <meshStandardMaterial color="#111827" roughness={0.88} />
              </mesh>
              <mesh>
                <cylinderGeometry args={[radius * 0.56, radius * 0.56, width + 0.03, 12]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.85} roughness={0.2} />
              </mesh>
            </group>
          );
        })}

        {/* Headlights */}
        <mesh position={[-0.45, 0.5, 1.18]}>
          <boxGeometry args={[0.24, 0.18, 0.08]} />
          <meshStandardMaterial
            color={pose.headlightsOn ? '#FEF08A' : '#CBD5E1'}
            emissive={pose.headlightsOn ? '#FACC15' : '#000000'}
            emissiveIntensity={pose.headlightsOn ? 0.9 : 0}
          />
        </mesh>
        <mesh position={[0.45, 0.5, 1.18]}>
          <boxGeometry args={[0.24, 0.18, 0.08]} />
          <meshStandardMaterial
            color={pose.headlightsOn ? '#FEF08A' : '#CBD5E1'}
            emissive={pose.headlightsOn ? '#FACC15' : '#000000'}
            emissiveIntensity={pose.headlightsOn ? 0.9 : 0}
          />
        </mesh>

        {/* JCB Backhoe / Construction Front Shovel & Rear Digging Arm (only on construction machines!) */}
        {VEHICLE_BY_ID[save.activeVehicleId]?.inConstructionFleet ? (
          <>
            {/* Articulated Front Loader Arm + Shovel */}
            <group position={[0, 0.5, 1.1]} rotation={[-pose.frontArmAngle, 0, 0]}>
              <mesh position={[-0.65, 0.05, 0.65]}>
                <boxGeometry args={[0.16, 0.16, 1.35]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
              <mesh position={[0.65, 0.05, 0.65]}>
                <boxGeometry args={[0.16, 0.16, 1.35]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
              <group position={[0, 0.05, 1.35]} rotation={[pose.frontBucketAngle, 0, 0]}>
                <mesh>
                  <boxGeometry args={[1.65, 0.52, 0.65]} />
                  <meshStandardMaterial color="#475569" />
                </mesh>
                {save.bucketSoil > 0 ? (
                  <mesh position={[0, 0.24, 0]}>
                    <boxGeometry args={[1.4, 0.25 + save.bucketSoil * 0.06, 0.5]} />
                    <meshStandardMaterial color="#FDE047" />
                  </mesh>
                ) : null}
              </group>
            </group>

            {/* Articulated Rear Digging Arm (Boom + Dipper + Rear Bucket + Stabilizers) */}
            <group position={[0, 0.45, -1.2]} rotation={[0, pose.rearSwingAngle, 0]}>
              {pose.stabilizersDown ? (
                <>
                  <mesh position={[-1.1, -0.35, 0]}>
                    <boxGeometry args={[0.24, 0.85, 0.24]} />
                    <meshStandardMaterial color="#DC2626" />
                  </mesh>
                  <mesh position={[1.1, -0.35, 0]}>
                    <boxGeometry args={[0.24, 0.85, 0.24]} />
                    <meshStandardMaterial color="#DC2626" />
                  </mesh>
                </>
              ) : null}
              <group rotation={[pose.rearBoomAngle, 0, 0]}>
                <mesh position={[0, 0.45, -0.55]}>
                  <boxGeometry args={[0.24, 0.24, 1.35]} />
                  <meshStandardMaterial color="#1E293B" />
                </mesh>
                <group position={[0, 0.55, -1.2]} rotation={[pose.rearDipperAngle, 0, 0]}>
                  <mesh position={[0, -0.45, -0.2]}>
                    <boxGeometry args={[0.2, 1.1, 0.2]} />
                    <meshStandardMaterial color="#F59E0B" />
                  </mesh>
                  <group position={[0, -1.0, -0.25]} rotation={[pose.rearBucketAngle, 0, 0]}>
                    <mesh>
                      <boxGeometry args={[0.55, 0.45, 0.55]} />
                      <meshStandardMaterial color="#334155" />
                    </mesh>
                  </group>
                </group>
              </group>
            </group>
          </>
        ) : null}
      </group>
    </>
  );
}
