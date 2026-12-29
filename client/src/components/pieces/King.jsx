import PieceFoot from "./PieceFoot";

export default function King() {
  return (
    <>
      <path d="M17 28C16.8 31 15.8 33.2 13.8 35.4H31.2C29.2 33.2 28.2 31 28 28Z" />
      <path className="piece-shade" d="M25 28.4H27.7C27.9 31 28.7 33 30.4 35H26.6C25.6 33 25.1 30.8 25 28.4Z" />
      <path d="M20.4 3H24.6V6H27.8V10H24.6V12.8C26.2 13.7 28.2 14 30.6 13.8C33.2 13.6 34.6 15.4 33.8 18L31 26.4H14L11.2 18C10.4 15.4 11.8 13.6 14.4 13.8C16.8 14 18.8 13.7 20.4 12.8V10H17.2V6H20.4Z" />
      <path className="piece-shade" d="M27.6 14.5L30.6 14.5C33 14.3 34.1 15.6 33.4 17.9L30.7 26H26.4C28.6 22.2 29 18 27.6 14.2Z" />
      <path className="piece-line" d="M22.5 16.4V21.6" />
      <rect x="12.6" y="25" width="19.8" height="3.4" rx="1.7" />
      <PieceFoot />
    </>
  );
}
