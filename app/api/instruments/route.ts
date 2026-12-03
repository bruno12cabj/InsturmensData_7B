
import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { put } from "@vercel/blob";

const sql = neon(process.env.DATABASE_URL!);

// CONSULTAR INSTRUMENTOS (GET)
export async function GET() {
  try {
    const instruments = await sql`
      SELECT
        id,
        person,
        name,
        part_number AS "partNumber",
        serial_number AS "serialNumber",
        photo_url AS photo
      FROM instruments
      ORDER BY created_at DESC
    `;

    return NextResponse.json(instruments);
  } catch (error) {
    console.error("Error al consultar instrumentos:", error);
    return NextResponse.json(
      { error: "No se pudieron consultar los instrumentos" },
      { status: 500 }
    );
  }
}

// REGISTRAR INSTRUMENTO (POST)
export async function POST(request: Request) {
  try {
    const form = await request.formData();

    const person = form.get("person")?.toString().trim();
    const name = form.get("name")?.toString().trim();
    const partNumber = form.get("partNumber")?.toString().trim();
    const serialNumber = form.get("serialNumber")?.toString().trim();
    const photoFile = form.get("photo");

    if (!person || !name || !partNumber || !serialNumber) {
      return NextResponse.json(
        { error: "Completá todos los campos obligatorios" },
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
      INSERT INTO instruments
        (person, name, part_number, serial_number, photo_url)
      VALUES
        (${person}, ${name}, ${partNumber}, ${serialNumber}, ${photoUrl})
      RETURNING
        id,
        person,
        name,
        part_number AS "partNumber",
        serial_number AS "serialNumber",
        photo_url AS photo
    `;

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("Error al registrar instrumento:", error);
    return NextResponse.json(
      { error: "No se pudo registrar el instrumento" },
      { status: 500 }
    );
  }
}
