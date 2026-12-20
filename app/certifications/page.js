import { certificates } from "../files";
import Gallery from "./gallery";
export const metadata = { title: "Certifications — Ashray Shetty" };
export default async function Certificates() {
  const files = await certificates();
  return (
    <>
      <header>
        <div className="wrap">
          <a className="logo" href="/">
            <svg
              width="30"
              height="30"
              viewBox="-16 -16 32 32"
              aria-hidden="true"
            >
              {Array.from({ length: 6 }, (_, i) => (
                <path
                  key={i}
                  transform={"rotate(" + i * 30 + ")"}
                  d="M0 -15V15"
                  stroke="var(--accent)"
                  strokeWidth="3"
                />
              ))}
            </svg>{" "}
            Ashray Shetty
          </a>
          <a className="talk" href="/#Education">
            ← Portfolio
          </a>
        </div>
      </header>
      <main className="wrap certificates">
        <h2>
          Certifications<span>.</span>
        </h2>
        {files.length ? (
          <Gallery files={files} />
        ) : (
          <p>No certificates published yet.</p>
        )}
      </main>
    </>
  );
}
