import PieceFoot from "./PieceFoot";

export default function Bishop() {
  return (
    <>
      <path d="M19 27.6C18.7 30.8 17.2 33.2 14.6 35.4H30.4C27.8 33.2 26.3 30.8 26 27.6Z" />
      <path className="piece-shade" d="M23.6 28H25.7C26 30.8 27.2 33 29.4 35H25.4C24.2 32.8 23.7 30.6 23.6 28Z" />
      <circle cx="22.5" cy="6.8" r="2.2" />
      <path d="M22.5 8.8C27.6 12.4 30.2 16.6 30.2 20.4C30.2 24 27.4 26 22.5 26C17.6 26 14.8 24 14.8 20.4C14.8 16.6 17.4 12.4 22.5 8.8Z" />
      <path className="piece-shade" d="M23.6 10.2C27.7 13.4 29.8 17 29.8 20.4C29.8 23.4 27.6 25.2 24 25.6C27.2 21.2 27 15.4 23.6 10.2Z" />
      <path className="piece-line" d="M26.4 13.2L21.4 19.4" />
      <rect x="15.4" y="24.8" width="14.2" height="3.4" rx="1.7" />
      <PieceFoot />
    </>
  );
}
