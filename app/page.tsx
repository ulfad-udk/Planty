import PlantIdentifier from "./components/PlantIdentifier";

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-start bg-gradient-to-br from-green-100 to-green-200 px-3 py-6 text-green-950 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="mb-4 text-center text-3xl font-bold text-green-900 sm:mb-6 sm:text-4xl">
        Planty
      </h1>
      <PlantIdentifier />
    </main>
  );
}
