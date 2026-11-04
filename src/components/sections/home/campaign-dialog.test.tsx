import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CampaignDialog, POPUP_DELAY_MS, popupSessionKey } from "./campaign-dialog";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element -- doble de prueba
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

const popup = {
  image: { src: "https://cdn.test/becas.jpg", alt: "Becas de inglés", width: 800, height: 800 },
  href: "/productos/ahorros",
};

function setViewport(small: boolean) {
  window.matchMedia = vi
    .fn()
    .mockReturnValue({ matches: small }) as unknown as typeof window.matchMedia;
}

describe("CampaignDialog", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    setViewport(false);
  });
  afterEach(() => vi.useRealTimers());

  it("se abre tras el retardo y solo una vez por sesión", () => {
    const first = render(<CampaignDialog popup={popup} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    act(() => vi.advanceTimersByTime(POPUP_DELAY_MS));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(sessionStorage.getItem(popupSessionKey(popup))).toBe("1");
    first.unmount();

    render(<CampaignDialog popup={popup} />);
    act(() => vi.advanceTimersByTime(POPUP_DELAY_MS * 2));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("en pantallas pequeñas usa un aviso inferior en vez del modal", () => {
    setViewport(true);
    render(<CampaignDialog popup={popup} />);
    act(() => vi.advanceTimersByTime(POPUP_DELAY_MS));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("region", { name: "Campaña destacada" })).toBeInTheDocument();
  });

  it("una campaña nueva vuelve a mostrarse en la misma sesión", () => {
    sessionStorage.setItem(popupSessionKey(popup), "1");
    render(
      <CampaignDialog
        popup={{ ...popup, image: { ...popup.image, src: "https://cdn.test/otra.jpg" } }}
      />,
    );
    act(() => vi.advanceTimersByTime(POPUP_DELAY_MS));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
