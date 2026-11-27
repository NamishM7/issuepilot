import Sidebar from "../components/Sidebar";

interface PlaceholderPageProps {
  title: string;
  description: string;
}

function PlaceholderPage({
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <div className="d-flex">
      <Sidebar />

      <main
        className="flex-grow-1 p-4"
        style={{
          backgroundColor: "#0f111a",
          minHeight: "100vh",
          minWidth: 0,
        }}
      >
        <h2 className="text-white fw-bold">{title}</h2>
        <p className="text-secondary">{description}</p>
      </main>
    </div>
  );
}

export default PlaceholderPage;