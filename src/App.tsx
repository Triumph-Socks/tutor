import React from "react";
import { AnimatePresence } from "framer-motion";
import { StoreProvider, useStore } from "./lib/store";
import { Layout } from "./components/Layout";
import { Dashboard } from "./components/Dashboard";
import { RoomHub } from "./components/RoomHub";
import { Whiteboard } from "./components/Whiteboard";
import { CodePlayground } from "./components/CodePlayground";
import { Students } from "./components/Students";
import { Fees } from "./components/Fees";
import { Schedule } from "./components/Schedule";
import { SharedSpace } from "./components/SharedSpace";
import { Team } from "./components/Team";
import { PresentationOverlay } from "./components/Presentation";

function Router() {
  const { view } = useStore();
  switch (view) {
    case "dashboard": return <Dashboard />;
    case "hub": return <RoomHub />;
    case "board": return <Whiteboard />;
    case "lab": return (
      <div className="mx-auto max-w-5xl space-y-4">
        <p className="text-[13px] text-ink-500 dark:text-ink-400">
          The same runner that powers <b className="text-ink-700 dark:text-ink-200">Presentation Mode</b> — use it standalone to demo Python traces, SQL queries and HTML/CSS live in class. Runs fully in-browser, no setup.
        </p>
        <CodePlayground />
      </div>
    );
    case "students": return <Students />;
    case "fees": return <Fees />;
    case "schedule": return <Schedule />;
    case "shared": return <SharedSpace />;
    case "team": return <Team />;
    default: return <Dashboard />;
  }
}

function Shell() {
  const { presentLesson } = useStore();
  return (
    <>
      <Layout>
        <Router />
      </Layout>
      <AnimatePresence>{presentLesson && <PresentationOverlay key={presentLesson.id} />}</AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
