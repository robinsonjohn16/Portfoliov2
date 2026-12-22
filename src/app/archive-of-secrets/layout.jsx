export const metadata = {
  title: "The Archive of Secrets",
  description:
    "A premium cinematic digital archive — mysterious objects, documents, and stories never meant to be found.",
};

export default function ArchiveOfSecretsLayout({ children }) {
  return (
    <div className="aos-root min-h-screen bg-[#050505] text-[#F1EFEA] antialiased">
      {children}
    </div>
  );
}
