import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

describe("App first-run and learning flow", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("creates a pet, switches a base action, learns an unknown action, and persists it", async () => {
    const user = userEvent.setup();
    const { container, unmount } = render(<App />);

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).toBeInstanceOf(HTMLInputElement);

    const file = new File(["pixel pet"], "dog.png", { type: "image/png" });
    fireEvent.change(fileInput as HTMLInputElement, { target: { files: [file] } });

    await user.click(screen.getByRole("button", { name: /创建像素桌宠/ }));

    expect(await screen.findByText(/我在这里/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /趴下lie/ }));
    expect(await screen.findByText(/趴下，收到/)).toBeInTheDocument();

    await user.type(screen.getByLabelText("指令"), "你能不能像被老板骂了一样委屈");
    await user.click(screen.getByRole("button", { name: /发送指令/ }));

    expect(await screen.findByText("我还不会这个动作，我学一下。")).toBeInTheDocument();
    expect(await screen.findByText(/学会啦/)).toBeInTheDocument();

    const persisted = window.localStorage.getItem("ai-pixel-pet.snapshot.v1");
    expect(persisted).toContain("custom_wronged");

    unmount();
    render(<App />);

    expect((await screen.findAllByText(/像被老板骂/)).length).toBeGreaterThan(0);
    await user.type(screen.getByLabelText("指令"), "装委屈一下");
    await user.click(screen.getByRole("button", { name: /发送指令/ }));

    await waitFor(() => {
      expect(screen.getByText(/收到/)).toBeInTheDocument();
    });
  });
});
