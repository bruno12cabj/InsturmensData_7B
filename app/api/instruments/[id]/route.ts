
import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { put } from "@vercel/blob";

const sql = neon(process.env.DATABASE_URL!);

type Context = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const instrumentId = Number(id);

    if (!Number.isInteger(instrumentId) || instrumentId <= 0) {
      return NextResponse.json(
        { error: "ID inválido" },
        { status: 400 }
      );
    }

    const form = await request.formData();

    const person = form.get("person")?.toString().trim();
    const name = form.get("name")?.toString().trim();
    const partNumber = form.get("partNumber")?.toString().trim();
    const serialNumber = form.get("serialNumber")?.toString().trim();
    const photoFile = form.get("photo");

    if (!person || !name || !partNumber || !serialNumber) {
      return NextResponse.json(
        { error: "Completá todos los campos" },
        { status: 400 }
      );
    }

    let photoUrl: string | null = null;

    if (photoFile instanceof File && photoFile.size > 0) {
      if (
        !photoFile.type.startsWith("image/") ||
        photoFile.size > 5 * 1024 * 1024
      ) {
        return NextResponse.json(
          { error: "La foto debe ser una imagen de hasta 5 MB" },
          { status: 400 }
        );
      }

      const safeName = photoFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");

      const blob = await put(
        `instruments/${Date.now()}-${safeName}`,
        photoFile,
        { access: "public", addRandomSuffix: true }
      );

      photoUrl = blob.url;
    }

    const result = await sql`
      UPDATE instruments
      SET
        person = ${person},
        name = ${name},
        part_number = ${partNumber},
        serial_number = ${serialNumber},
        photo_url = COALESCE(${photoUrl}, photo_url)
      WHERE id = ${instrumentId}
      RETURNING
        id,
        person,
        name,
        part_number AS "partNumber",
        serial_number AS "serialNumber",
        photo_url AS photo
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { error: "Instrumento no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error al editar instrumento:", error);
    return NextResponse.json(
      { error: "No se pudo editar el instrumento" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const instrumentId = Number(id);

    if (!Number.isInteger(instrumentId) || instrumentId <= 0) {
      return NextResponse.json(
        { error: "ID inválido" },
        { status: 400 }
      );
    }

    const result = await sql`
      DELETE FROM instruments
      WHERE id = ${instrumentId}
      RETURNING id
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { error: "Instrumento no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error al eliminar instrumento:", error);
    return NextResponse.json(
      { error: "No se pudo eliminar el instrumento" },
      { status: 500 }
    );
  }
}
