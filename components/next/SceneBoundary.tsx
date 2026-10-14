"use client";

import { Component, type ReactNode } from "react";

export class SceneBoundary extends Component<
  {
    children: ReactNode;
    onError: () => void;
  },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    console.warn(
      "The 3D module could not load; retaining the scene still.",
      error,
    );
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
