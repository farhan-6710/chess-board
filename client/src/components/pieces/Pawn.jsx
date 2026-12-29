import PieceFoot from "./PieceFoot";

export default function Pawn() {
  return (
    <>
      <path d="M19.4 21C19.3 27.4 17.4 31.6 14.4 35.4H30.6C27.6 31.6 25.7 27.4 25.6 21Z" />
      <path className="piece-shade" d="M23.4 21H25.3C25.4 27.4 27.1 31.4 29.9 35H25.6C24.2 31 23.5 26.6 23.4 21Z" />
      <circle cx="22.5" cy="13.4" r="5.7" />
      <path className="piece-shade" d="M23.6 8.2A5.35 5.35 0 0 1 23.6 18.6C25.7 15.4 25.7 11.4 23.6 8.2Z" />
      <rect x="15.9" y="18.6" width="13.2" height="3.4" rx="1.7" />
      <PieceFoot />
    </>
  );
}
