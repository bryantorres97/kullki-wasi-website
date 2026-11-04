import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { COMPLAINTS_FORM_URL } from "@/config/institution";
import { ComplaintFormEmbed } from "./complaint-form-embed";

const CONFIRMATION = "¿Ves el mensaje de confirmación?";

const iframe = () => screen.getByTitle("Formulario de quejas y reclamos");

describe("ComplaintFormEmbed", () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("incrusta el formulario en su modo embebido y muestra la carga", () => {
    render(<ComplaintFormEmbed />);
    expect(iframe()).toHaveAttribute("src", `${COMPLAINTS_FORM_URL}?embedded=true`);
    expect(screen.getByText("Cargando el formulario")).toBeInTheDocument();
    fireEvent.load(iframe());
    expect(screen.queryByText("Cargando el formulario")).not.toBeInTheDocument();
  });

  it("deduce el envío de la navegación y vuelve al formulario con otra respuesta", () => {
    render(<ComplaintFormEmbed maxResponseDays={15} />);
    fireEvent.load(iframe());
    expect(screen.queryByText(CONFIRMATION)).not.toBeInTheDocument();

    fireEvent.load(iframe());
    expect(screen.getByText(CONFIRMATION)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("15 días hábiles");
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    expect(iframe()).toHaveClass("h-96");

    fireEvent.load(iframe());
    expect(screen.queryByText(CONFIRMATION)).not.toBeInTheDocument();
    expect(iframe()).not.toHaveClass("h-96");
  });

  it("sin plazo cargado en el CMS no promete ninguno", () => {
    render(<ComplaintFormEmbed />);
    fireEvent.load(iframe());
    fireEvent.load(iframe());
    expect(screen.getByRole("status")).not.toHaveTextContent("días");
  });

  it("si el formulario no carga, ofrece abrirlo aparte", () => {
    vi.useFakeTimers();
    render(<ComplaintFormEmbed />);
    expect(screen.queryByRole("link", { name: /Ábrelo aquí/ })).not.toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(15_000);
    });
    expect(screen.getByRole("link", { name: /Ábrelo aquí/ })).toHaveAttribute(
      "href",
      COMPLAINTS_FORM_URL,
    );
    fireEvent.load(iframe());
    expect(screen.queryByRole("link", { name: /Ábrelo aquí/ })).not.toBeInTheDocument();
  });
});
