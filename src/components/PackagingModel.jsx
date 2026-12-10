import { Float, ContactShadows } from "@react-three/drei";
import {
  CorrugatedRollModel,
  CorrugatedBoxModel,
  DieCutBoxModel,
  PartitionBoxModel,
  CorrugatedSheetsModel,
  BrownWhiteBoxesModel,
} from "../models/ProductModels";

const MODEL_MAP = {
  "corrugated-rolls": CorrugatedRollModel,
  "corrugated-boxes": CorrugatedBoxModel,
  "die-cut-boxes": DieCutBoxModel,
  "partition-boxes": PartitionBoxModel,
  "corrugated-sheets": CorrugatedSheetsModel,
  "brown-white-boxes": BrownWhiteBoxesModel,
};

function PackagingModel({ type = "corrugated-boxes", materials }) {
  const ModelComponent = MODEL_MAP[type] || CorrugatedBoxModel;

  return (
    <>
      <Float speed={1.35} rotationIntensity={0.08} floatIntensity={0.16}>
        <ModelComponent mats={materials} />
      </Float>
      <ContactShadows
        position={[0, -0.82, 0]}
        opacity={0.32}
        scale={4.8}
        blur={2.2}
        frames={1}
        resolution={256}
      />
    </>
  );
}

export default PackagingModel;
