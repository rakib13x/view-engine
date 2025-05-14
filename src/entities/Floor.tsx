import Apartment from "./Apartment";

type Floor = {
  id: string;
  floorIndex: number;
  xGridAxisSize: number;
  yGridAxisSize: number;
  height: number;
  apartments: Apartment[];
};

export default Floor;