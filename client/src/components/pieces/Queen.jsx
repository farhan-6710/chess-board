import PieceFoot from "./PieceFoot";

export default function Queen() {
  return (
    <>
      <path d="M17 28C16.8 31 15.8 33.2 13.8 35.4H31.2C29.2 33.2 28.2 31 28 28Z" />
      <path className="piece-shade" d="M25 28.4H27.7C27.9 31 28.7 33 30.4 35H26.6C25.6 33 25.1 30.8 25 28.4Z" />
      <path d="M9.4 13.4L15.2 19.8L16.4 10.6L20.4 18.4L22.5 8.8L24.6 18.4L28.6 10.6L29.8 19.8L35.6 13.4L31.6 26.4H13.4Z" />
      <path className="piece-shade" d="M34.4 15.4L31.3 26H26.6L29.5 20.8L29.9 20.6Z" />
      <circle cx="9.2" cy="12" r="2" />
      <circle cx="16.2" cy="8.8" r="2" />
      <circle cx="22.5" cy="7" r="2" />
      <circle cx="28.8" cy="8.8" r="2" />
      <circle cx="35.8" cy="12" r="2" />
      <rect x="12.6" y="25" width="19.8" height="3.4" rx="1.7" />
      <PieceFoot />
    </>
  );
}
