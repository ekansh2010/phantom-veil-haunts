import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Theater from "@/components/Theater";
import MovieCard from "@/components/MovieCard";
import type { Movie } from "@/data/movies";

const base: Movie = { id: "pd-nosferatu", title: "Nosferatu", poster: "/p.jpg", rating: 7.9, duration: "1h 34m", year: 1922, description: "d", genre: "Silent Horror", cast: [] };
const hd: Movie = {
  ...base,
  stream: {
    url: "https://upload.wikimedia.org/x.webm",
    page: "https://commons.wikimedia.org/wiki/File:X.webm",
    provider: "Wikimedia Commons",
    height: 1080,
    quality: "1080p",
    hd: true,
    fallback: { url: "https://archive.org/download/n/n.mp4", provider: "Internet Archive", quality: "240p" },
  },
};
const sd: Movie = { ...base, id: "pd-haxan", stream: { url: "https://archive.org/download/h/h.mp4", page: "https://archive.org/details/h", provider: "Internet Archive", height: 240, quality: "240p", hd: false } };

const video = () => document.querySelector("video") as HTMLVideoElement;

describe("Theater film player", () => {
  it("plays the HD copy on the page and shows its quality and provider", () => {
    render(<Theater movie={hd} mode="film" onClose={() => {}} />);
    expect(video().getAttribute("src")).toBe(hd.stream!.url);
    expect(screen.getByText("1080p")).toBeInTheDocument();
    expect(screen.getByText(/Public domain · Wikimedia Commons/)).toBeInTheDocument();
  });

  it("never links off-site", () => {
    render(<Theater movie={hd} mode="film" onClose={() => {}} />);
    expect(document.querySelectorAll("a")).toHaveLength(0);
  });

  it("switches to the fallback copy when the main one fails, then shows a retry screen", () => {
    render(<Theater movie={hd} mode="film" onClose={() => {}} />);
    fireEvent.error(video());
    expect(video().getAttribute("src")).toBe(hd.stream!.fallback!.url);
    expect(screen.getByText(/Internet Archive/)).toBeInTheDocument();

    fireEvent.error(video());
    expect(video()).toBeNull();
    expect(screen.getByText(/stream didn't load/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(video().getAttribute("src")).toBe(hd.stream!.url);
  });

  it("shows the retry screen straight away when there is no fallback", () => {
    render(<Theater movie={sd} mode="film" onClose={() => {}} />);
    fireEvent.error(video());
    expect(screen.getByText(/stream didn't load/i)).toBeInTheDocument();
  });

  it("closes on Escape", () => {
    const onClose = vi.fn();
    render(<Theater movie={hd} mode="film" onClose={onClose} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe("MovieCard quality badge", () => {
  const card = (m: Movie) => render(<MemoryRouter><MovieCard movie={m} /></MemoryRouter>);

  it("labels HD films", () => {
    card(hd);
    expect(screen.getByText("HD")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAccessibleName(/full movie available in 1080p/);
  });

  it("labels SD films", () => {
    card(sd);
    expect(screen.getByText("SD")).toBeInTheDocument();
  });

  it("shows no badge for trailer-only titles", () => {
    card(base);
    expect(screen.queryByText("Full movie")).toBeNull();
    expect(screen.queryByText(/^(HD|SD)$/)).toBeNull();
  });
});
