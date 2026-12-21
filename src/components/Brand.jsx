// Official company logo (same file as the website: public/images/logo.jpeg), cropped to the logo area by .logo-crop.
export default function Brand() {
  return (
    <span className="brand">
      <span className="logo-crop"><img src="/images/logo.jpeg" alt="Sinai Logistics" width={1344} height={756} /></span>
    </span>
  );
}
