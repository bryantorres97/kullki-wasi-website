import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FaqExplorer } from "./faq-explorer";

// Con el CMS sin preguntas, la página no pinta este componente: se comprueba aquí.
const item = (question: string, text: string) => ({ question, text, answer: <p>{text}</p> });
const groups = [
  { title: "Cuentas", slug: "cuentas", items: [item("¿Cómo abro una cuenta?", "Con tu cédula.")] },
  { title: "Créditos", slug: "creditos", items: [item("¿Qué necesito?", "Planilla de luz.")] },
];

afterEach(cleanup);

const search = (value: string) =>
  fireEvent.change(screen.getByLabelText("Busca tu pregunta"), { target: { value } });

describe("FaqExplorer", () => {
  it("muestra los temas con su ancla y todas las respuestas en el HTML", () => {
    render(<FaqExplorer groups={groups} />);
    expect(screen.getByRole("link", { name: "Créditos" })).toHaveAttribute("href", "#creditos");
    expect(document.getElementById("creditos")).not.toBeNull();
    expect(screen.getByText("Con tu cédula.")).toBeInTheDocument();
  });

  it("busca sin tildes en preguntas, respuestas y temas", () => {
    render(<FaqExplorer groups={groups} />);
    search("cedula");
    expect(screen.getByText("¿Cómo abro una cuenta?")).toBeInTheDocument();
    expect(screen.queryByText("¿Qué necesito?")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("1 pregunta encontrada");
    search("CREDITO");
    expect(screen.getByText("¿Qué necesito?")).toBeInTheDocument();
  });

  it("sin resultados ofrece escribir", () => {
    render(<FaqExplorer groups={groups} />);
    search("hipoteca");
    expect(screen.getByRole("link", { name: "escríbenos" })).toHaveAttribute("href", "/contacto");
  });
});
