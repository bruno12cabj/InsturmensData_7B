
"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

type Instrument = {
  id: number;
  person: string;
  name: string;
  partNumber: string;
  serialNumber: string;
  photo: string;
};

export default function Home() {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [person, setPerson] = useState("");
  const [name, setName] = useState("");
  const [partNumber, setPartNumber] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [photo, setPhoto] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  function handlePhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Seleccioná un archivo de imagen.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!person || !name || !partNumber || !serialNumber) {
      alert("Completá todos los campos.");
      return;
    }

    const instrument: Instrument = {
      id: editingId ?? Date.now(),
      person,
      name,
      partNumber,
      serialNumber,
      photo,
    };

    if (editingId !== null) {
      setInstruments((prev) =>
        prev.map((item) =>
          item.id === editingId ? instrument : item
        )
      );
    } else {
      setInstruments((prev) => [...prev, instrument]);
    }

    clearForm();
  }

  function clearForm() {
    setPerson("");
    setName("");
    setPartNumber("");
    setSerialNumber("");
    setPhoto("");
    setEditingId(null);
  }

  function editInstrument(item: Instrument) {
    setPerson(item.person);
    setName(item.name);
    setPartNumber(item.partNumber);
    setSerialNumber(item.serialNumber);
    setPhoto(item.photo);
    setEditingId(item.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteInstrument(id: number) {
    if (confirm("¿Estás seguro de eliminar este instrumento?")) {
      setInstruments((prev) =>
        prev.filter((item) => item.id !== id)
      );
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-slate-950 text-white shadow-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-7">
          <div>
            <h1 className="text-2xl font-bold tracking-wider">
              INSTRUMENTS DATA
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              AERONAUTICAL COMPONENTS DATABASE
            </p>
          </div>
          <div className="hidden rounded-lg border border-blue-400 px-4 py-2 text-sm text-blue-300 sm:block">
            SYSTEM 7B
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-8 px-6 py-10">
        <section>
          <h2 className="text-2xl font-bold">
            Gestión de instrumentos
          </h2>
          <p className="mt-2 text-slate-500">
            Registro y administración de instrumentos aeronáuticos.
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-6 text-lg font-bold">
            {editingId !== null ? "Editar instrumento" : "Registrar nuevo instrumento"}
          </h3>

          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Persona que carga el dato
              </label>
              <input
                required
                value={person}
                onChange={(e) => setPerson(e.target.value)}
                placeholder="Nombre y apellido"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Nombre del instrumento
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Radioaltímetro"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Número de parte (Part Number)
              </label>
              <input
                required
                value={partNumber}
                onChange={(e) => setPartNumber(e.target.value)}
                placeholder="Ej. PN-12345"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Número de serie (Serial Number)
              </label>
              <input
                required
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="Ej. SN-98765"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold">
                Fotografía del instrumento
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhoto}
                className="w-full rounded-lg border border-slate-300 p-3"
              />
              {photo && (
                <img
                  src={photo}
                  alt="Vista previa del instrumento"
                  className="mt-4 h-32 rounded-lg border object-contain"
                />
              )}
            </div>

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800"
              >
                {editingId !== null ? "Guardar cambios" : "Registrar instrumento"}
              </button>

              <button
                type="button"
                onClick={clearForm}
                className="rounded-lg border border-slate-300 px-6 py-3 font-semibold hover:bg-slate-100"
              >
                Limpiar
              </button>
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-6">
            <div>
              <h3 className="text-lg font-bold">
                Instrumentos registrados
              </h3>
              <p className="text-sm text-slate-500">
                Inventario de componentes aeronáuticos
              </p>
            </div>
            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-bold text-blue-800">
              Total: {instruments.length}
            </span>
          </div>

          {instruments.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <p className="text-lg font-semibold">
                No hay instrumentos registrados
              </p>
              <p className="mt-2 text-sm">
                Completá el formulario para agregar el primer instrumento.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-4">Foto</th>
                    <th className="p-4">Instrumento</th>
                    <th className="p-4">Part Number</th>
                    <th className="p-4">Serial Number</th>
                    <th className="p-4">Responsable</th>
                    <th className="p-4">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {instruments.map((item) => (
                    <tr key={item.id} className="border-t border-slate-100">
                      <td className="p-4">
                        {item.photo ? (
                          <img
                            src={item.photo}
                            alt={item.name}
                            className="h-14 w-14 rounded-lg object-cover"
                          />
                        ) : (
                          <span className="text-slate-400">Sin foto</span>
                        )}
                      </td>
                      <td className="p-4 font-semibold">{item.name}</td>
                      <td className="p-4">{item.partNumber}</td>
                      <td className="p-4">{item.serialNumber}</td>
                      <td className="p-4">{item.person}</td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editInstrument(item)}
                            className="rounded bg-amber-100 px-3 py-2 text-amber-800 hover:bg-amber-200"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => deleteInstrument(item.id)}
                            className="rounded bg-red-100 px-3 py-2 text-red-700 hover:bg-red-200"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="pb-6 text-center text-xs text-slate-400">
          INSTRUMENTS DATA 7B · AERONAUTICAL DATABASE
        </footer>
      </div>
    </main>
  );
}
