
"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";

type Instrument = {
  id: number;
  person: string;
  name: string;
  partNumber: string;
  serialNumber: string;
  photo: string | null;
};

export default function Home() {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [person, setPerson] = useState("");
  const [name, setName] = useState("");
  const [partNumber, setPartNumber] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [photo, setPhoto] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadInstruments() {
      try {
        const response = await fetch("/api/instruments");
        if (!response.ok) throw new Error("No se pudieron cargar los instrumentos");
        setInstruments(await response.json());
      } catch (error) {
        console.error(error);
        alert("Error al cargar los instrumentos.");
      } finally {
        setLoading(false);
      }
    }

    loadInstruments();
  }, []);

  function handlePhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Seleccioná un archivo de imagen.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("La imagen no puede superar los 5 MB.");
      e.target.value = "";
      return;
    }

    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  }

  function clearForm() {
    setPerson("");
    setName("");
    setPartNumber("");
    setSerialNumber("");
    setPhoto("");
    setPhotoFile(null);
    setEditingId(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!person.trim() || !name.trim() || !partNumber.trim() || !serialNumber.trim()) {
      alert("Completá todos los campos.");
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("person", person);
      formData.append("name", name);
      formData.append("partNumber", partNumber);
      formData.append("serialNumber", serialNumber);

      if (photoFile) formData.append("photo", photoFile);

      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing ? `/api/instruments/${editingId}` : "/api/instruments",
        {
          method: isEditing ? "PUT" : "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "No se pudo guardar el instrumento.");
      }

      if (isEditing) {
        setInstruments((prev) =>
          prev.map((item) => item.id === editingId ? result : item)
        );
        alert("Instrumento actualizado correctamente.");
      } else {
        setInstruments((prev) => [result, ...prev]);
        alert("Instrumento registrado correctamente.");
      }

      clearForm();
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : "Ocurrió un error.");
    } finally {
      setSaving(false);
    }
  }

  function editInstrument(item: Instrument) {
    setPerson(item.person);
    setName(item.name);
    setPartNumber(item.partNumber);
    setSerialNumber(item.serialNumber);
    setPhoto(item.photo || "");
    setPhotoFile(null);
    setEditingId(item.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteInstrument(id: number) {
    if (!confirm("¿Estás seguro de eliminar este instrumento?")) return;

    try {
      const response = await fetch(`/api/instruments/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "No se pudo eliminar el instrumento.");
      }

      setInstruments((prev) => prev.filter((item) => item.id !== id));

      if (editingId === id) clearForm();

      alert("Instrumento eliminado correctamente.");
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : "Ocurrió un error.");
    }
  }

  const filteredInstruments = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return instruments;

    return instruments.filter((item) =>
      [
        item.name,
        item.partNumber,
        item.serialNumber,
        item.person,
      ].some((value) => value.toLowerCase().includes(term))
    );
  }, [instruments, search]);

  const withPhoto = instruments.filter((item) => item.photo).length;

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20";

  const labelClass =
    "mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400";

  return (
    <main className="min-h-screen bg-[#080f1c] text-slate-100">
      {/* HEADER */}
      <header className="border-b border-slate-800 bg-[#0d1728]">
        <div className="mx-auto flex max-w-[1450px] items-center justify-between px-5 py-5 md:px-10">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-400/10 text-2xl">
              ✈
            </div>
            <div>
              <h1 className="text-xl font-black tracking-[0.16em] text-white md:text-2xl">
                INSTRUMENTS <span className="text-sky-400">DATA</span>
              </h1>
              <p className="mt-1 text-[10px] font-semibold tracking-[0.25em] text-slate-500">
                AERONAUTICAL COMPONENTS DATABASE
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
            <span className="text-xs font-semibold tracking-widest text-emerald-400">
              SYSTEM ONLINE
            </span>
            <span className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-sky-300">
              7B
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1450px] space-y-8 px-5 py-8 md:px-10 md:py-10">
        {/* TITLE */}
        <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.25em] text-sky-400">
              CONTROL PANEL / INVENTORY
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
              Gestión de instrumentos
            </h2>
            <p className="mt-3 text-sm text-slate-400">
              Sistema de registro y administración de componentes aeronáuticos.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#101d30] px-4 py-3">
            <p className="text-[10px] font-bold tracking-widest text-slate-500">
              BASE DE DATOS
            </p>
            <p className="mt-1 text-sm font-semibold text-sky-300">
              NEON POSTGRESQL
            </p>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-[#101d30] p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-widest text-slate-400">
                TOTAL REGISTRADOS
              </p>
              <span className="text-xl text-sky-400">▤</span>
            </div>
            <p className="mt-4 text-4xl font-bold text-white">
              {instruments.length}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Instrumentos en la base de datos
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#101d30] p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-widest text-slate-400">
                CON FOTOGRAFÍA
              </p>
              <span className="text-xl text-sky-400">▧</span>
            </div>
            <p className="mt-4 text-4xl font-bold text-white">{withPhoto}</p>
            <p className="mt-2 text-xs text-slate-500">
              Componentes con imagen cargada
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#101d30] p-5 sm:col-span-2 xl:col-span-1">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-widest text-slate-400">
                ESTADO DEL SISTEMA
              </p>
              <span className="text-xl text-emerald-400">●</span>
            </div>
            <p className="mt-4 text-2xl font-bold text-emerald-400">OPERATIVO</p>
            <p className="mt-2 text-xs text-slate-500">
              Gestión de inventario disponible
            </p>
          </div>
        </section>

        {/* FORM */}
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#101d30] shadow-2xl shadow-black/20">
          <div className="flex items-center justify-between border-b border-slate-800 px-6 py-5 md:px-8">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-sky-400">
                DATA ENTRY
              </p>
              <h3 className="mt-1 text-lg font-bold text-white">
                {editingId !== null ? "Editar instrumento" : "Registrar instrumento"}
              </h3>
            </div>
            <span className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-400">
              {editingId !== null ? `ID #${editingId}` : "NUEVO REGISTRO"}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5 p-6 md:grid-cols-2 md:p-8">
            <div>
              <label className={labelClass}>Responsable de carga</label>
              <input
                required
                value={person}
                onChange={(e) => setPerson(e.target.value)}
                placeholder="Nombre y apellido"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Nombre del instrumento</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Radioaltímetro"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Part Number</label>
              <input
                required
                value={partNumber}
                onChange={(e) => setPartNumber(e.target.value)}
                placeholder="Ej. PN-12345"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Serial Number</label>
              <input
                required
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="Ej. SN-98765"
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Fotografía del instrumento</label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-600 bg-slate-950/50 p-6 text-center transition hover:border-sky-400 hover:bg-sky-400/5">
                <span className="text-3xl text-sky-400">＋</span>
                <span className="mt-2 text-sm font-semibold text-slate-300">
                  Seleccionar fotografía
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  JPG, PNG o WEBP · Máximo 5 MB
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhoto}
                  className="hidden"
                />
              </label>

              {photo && (
                <div className="mt-4 flex items-center gap-4 rounded-xl border border-slate-700 bg-slate-950 p-3">
                  <img
                    src={photo}
                    alt="Vista previa del instrumento"
                    className="h-20 w-20 rounded-lg bg-slate-900 object-contain"
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Fotografía seleccionada
                    </p>
                    <p className="mt-1 text-xs text-emerald-400">
                      Vista previa disponible
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPhoto("");
                      setPhotoFile(null);
                    }}
                    className="ml-auto rounded-lg px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-400/10"
                  >
                    Quitar
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-2 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-sky-500 px-6 py-3 text-sm font-bold text-[#081321] transition hover:bg-sky-400 disabled:opacity-50"
              >
                {saving
                  ? "Guardando..."
                  : editingId !== null
                    ? "Guardar cambios"
                    : "+ Registrar instrumento"}
              </button>

              <button
                type="button"
                onClick={clearForm}
                className="rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
              >
                Limpiar formulario
              </button>
            </div>
          </form>
        </section>

        {/* INVENTORY TABLE */}
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#101d30]">
          <div className="flex flex-col justify-between gap-5 border-b border-slate-800 p-6 md:flex-row md:items-center md:px-8">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-sky-400">
                COMPONENT DATABASE
              </p>
              <h3 className="mt-1 text-xl font-bold text-white">
                Inventario registrado
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Listado general de instrumentos aeronáuticos
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar instrumento..."
                className="min-w-0 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-sky-400 sm:w-64"
              />
              <span className="flex items-center justify-center rounded-xl border border-sky-400/20 bg-sky-400/10 px-4 py-3 text-sm font-bold text-sky-300">
                TOTAL: {instruments.length}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="p-16 text-center text-sm text-slate-400">
              Cargando base de datos...
            </div>
          ) : filteredInstruments.length === 0 ? (
            <div className="p-16 text-center">
              <div className="text-4xl text-slate-700">▤</div>
              <p className="mt-4 font-semibold text-slate-300">
                {search ? "No se encontraron resultados" : "No hay instrumentos registrados"}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {search
                  ? "Probá con otro término de búsqueda."
                  : "Los nuevos registros aparecerán en esta tabla."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-950/70 text-[10px] uppercase tracking-widest text-slate-400">
                  <tr>
                    <th className="px-6 py-4">Imagen</th>
                    <th className="px-6 py-4">Instrumento</th>
                    <th className="px-6 py-4">Part Number</th>
                    <th className="px-6 py-4">Serial Number</th>
                    <th className="px-6 py-4">Responsable</th>
                    <th className="px-6 py-4">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInstruments.map((item) => (
                    <tr
                      key={item.id}
                      className="border-t border-slate-800 transition hover:bg-sky-400/[0.03]"
                    >
                      <td className="px-6 py-4">
                        {item.photo ? (
                          <img
                            src={item.photo}
                            alt={item.name}
                            className="h-14 w-14 rounded-xl border border-slate-700 bg-slate-950 object-contain"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-600">
                            SIN FOTO
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 font-semibold text-white">
                        {item.name}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-sky-300">
                        {item.partNumber}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-300">
                        {item.serialNumber}
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        {item.person}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => editInstrument(item)}
                            className="rounded-lg border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-400/20"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteInstrument(item.id)}
                            className="rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/20"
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

        {/* FOOTER */}
        <footer className="flex flex-col justify-between gap-2 border-t border-slate-800 py-6 text-[10px] font-semibold tracking-widest text-slate-600 sm:flex-row">
          <span>INSTRUMENTS DATA 7B · AERONAUTICAL DATABASE</span>
          <span>AVIATION COMPONENT MANAGEMENT SYSTEM</span>
        </footer>
      </div>
    </main>
  );
}
