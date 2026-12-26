// Sinai CargoWave logo (public/images/logo.jpeg, same image as the website's silogo.jpeg), cropped to the circle by .logo-crop.
export default function Brand() {
  return (
    <span className="brand">
      <span className="logo-crop"><img src="/images/logo.jpeg" alt="Sinai CargoWave" width={1024} height={1024} /></span>
    </span>
  );
}
