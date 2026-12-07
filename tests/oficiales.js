// Las preguntas oficiales en el mismo orden y forma que ALL_QUESTIONS de
// src/data/exams/index.js, leyendo los JSON con fs (Node no importa JSON sin
// atributos). Lo usan los tests y la prueba en Chrome (scripts/e2e.mjs).
import { readFileSync } from 'node:fs';

const ORDEN = ['tai2025A', 'tai2025X', 'tai2024A', 'tai2022', 'tai2019'];

export const OFICIALES = ORDEN.map((id) => JSON.parse(readFileSync(new URL(`../src/data/exams/${id}.json`, import.meta.url), 'utf8'))).flatMap((exam) =>
  exam.parts.flatMap((part) =>
    part.questions.map((q) => ({ ...q, examId: exam.id, examTitle: exam.title, partId: part.id, partTitle: part.title })),
  ),
);
