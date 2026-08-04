import { apiFetch } from "@/lib/api";

interface Property {
  id: string;
  name: string;
  address_line1: string;
  city: string;
  state: string;
}

async function getProperties(): Promise<Property[]> {
  return apiFetch<Property[]>("/properties/");
}

export default async function PropertiesPage() {
  const properties = await getProperties();

  return (
    <main style={{ padding: "2rem" }}>
      <h1>Properties</h1>
      {properties.length === 0 ? (
        <p>No properties yet.</p>
      ) : (
        <ul>
          {properties.map((p) => (
            <li key={p.id}>
              <strong>{p.name}</strong> — {p.address_line1}, {p.city}, {p.state}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}