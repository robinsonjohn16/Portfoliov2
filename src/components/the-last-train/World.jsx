"use client";

import {
  CabinScene,
  DiningScene,
  EngineeringScene,
  LibraryScene,
  LoungeScene,
  ObservationScene,
  SleeperScene,
  StationScene,
  UnknownScene,
  VoidScene,
  WhiteFinaleScene,
} from "./carriages";
import { useTrainStore } from "./store";

export default function World() {
  const location = useTrainStore((s) => s.location);

  switch (location) {
    case "station":
      return <StationScene key="station" />;
    case "cabin":
      return <CabinScene key="cabin" />;
    case "lounge":
      return <LoungeScene key="lounge" />;
    case "dining":
      return <DiningScene key="dining" />;
    case "library":
      return <LibraryScene key="library" />;
    case "observation":
      return <ObservationScene key="observation" />;
    case "engineering":
      return <EngineeringScene key="engineering" />;
    case "sleeper":
      return <SleeperScene key="sleeper" />;
    case "unknown":
      return <UnknownScene key="unknown" />;
    case "white":
      return <WhiteFinaleScene key="white" />;
    default:
      return <VoidScene key="void" />;
  }
}
