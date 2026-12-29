import PieceFoot from "./PieceFoot";

export default function Rook() {
  return (
    <>
      <path d="M16.6 18.4C16.6 25.6 15.8 30.6 13.8 35.4H31.2C29.2 30.6 28.4 25.6 28.4 18.4Z" />
      <path className="piece-shade" d="M25 18.6H28.1C28.1 25.6 28.8 30.4 30.6 35H26.8C25.6 30.4 25 25.4 25 18.6Z" />
      <path d="M12.4 8.4H17.4V11.6H20V8.4H25V11.6H27.6V8.4H32.6V15.4L29.4 19.2H15.6L12.4 15.4Z" />
      <path className="piece-shade" d="M28 11.9V9.1H32.2V15.2L29.2 18.8H26.6L28 15.4Z" />
      <path className="piece-line" d="M13 15.2H32" />
      <PieceFoot />
    </>
  );
}
