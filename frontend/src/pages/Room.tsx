import { useParams } from "react-router-dom";

export function Room() {
  const { roomId } = useParams();

  return <>Room {roomId} here</>;
}
