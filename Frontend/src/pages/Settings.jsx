import React, { useState } from "react";
import { motion } from "framer-motion";
import { Settings, ShieldAlert, Key, Globe, Bell, Sliders, HardDrive, RefreshCw } from "lucide-react";

const SettingsPage = () => {
  const [apiKey, setApiKey] = useState("api_sk_live_6f582da081b2a95c47fe812");
  const [copied, setCopied] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const regenerateKey = () => {
    if (window.confirm("Regenerating the API key will invalidate the current key. Proceed?")) {
      setApiKey(`api_sk_live_${Math.random().toString(36).substring(2)}${Math.random().toString(36).substring(2)}`);
    }
  };

  const clearCache = () => {
    if (window.confirm("Reset all project/task settings and restore defaults? This clears local storage data.")) {
      localStorage.clear();
      setIsSyncing(true);
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
          System Settings
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Configure workspace variables, access keys, developer options and local storage parameters.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left pane: Options cards */}
        <div className="md:col-span-1 space-y-4">
          <div className="glass-card p-4 rounded-xl space-y-2">
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              Workspace Options
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Control preferences relative to tasks distribution and team assignments.
            </p>
          </div>
          <div className="glass-card p-4 rounded-xl space-y-2">
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              Developer Settings
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Integrate external triggers, webhooks, or query task databases via REST APIs.
            </p>
          </div>
        </div>

        {/* Right pane: Forms panels */}
        <div className="md:col-span-2 space-y-6">
          {/* Section 1: General Preferences */}
          <div className="glass-card p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center">
              <Globe className="mr-2.5 h-4.5 w-4.5 text-brand-500" />
              General Preferences
            </h3>
            <div className="space-y-3 pt-2 text-xs">
              <div className="flex items-center justify-between py-1.5">
                <div>
                  <p className="font-semibold text-zinc-950 dark:text-zinc-100">Auto-Save state changes</p>
                  <p className="text-[10px] text-zinc-400">Instantly persist modifications to local browser storage</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded border-zinc-300 text-brand-600 focus:ring-brand-500"
                />
              </div>
              <div className="flex items-center justify-between py-1.5 border-t border-zinc-100 dark:border-zinc-800">
                <div>
                  <p className="font-semibold text-zinc-950 dark:text-zinc-100">Daily productivity summary</p>
                  <p className="text-[10px] text-zinc-400">Receive summaries of completed tasks workload via notification dropdowns</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded border-zinc-300 text-brand-600 focus:ring-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Developer Keys */}
          <div className="glass-card p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center">
              <Key className="mr-2.5 h-4.5 w-4.5 text-brand-500" />
              Developer API Access
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Use this secret credential to fetch or upload your task workloads programmatically from third-party tools.
            </p>
            <div className="space-y-3 pt-2">
              <div className="flex space-x-2">
                <input
                  type="text"
                  readOnly
                  value={apiKey}
                  className="h-10 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-xs font-mono outline-none text-zinc-650 dark:border-zinc-800 dark:bg-zinc-950"
                />
                <button
                  onClick={copyToClipboard}
                  className="rounded-xl border border-zinc-200 bg-white px-4 text-xs font-semibold hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={regenerateKey}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                >
                  Regenerate API Key
                </button>
              </div>
            </div>
          </div>

          {/* Section 3: Reset Workspace (Danger Zone) */}
          <div className="glass-card p-6 rounded-2xl border-l-4 border-l-rose-500 space-y-4 bg-rose-50/5">
            <h3 className="text-sm font-bold text-rose-600 dark:text-rose-450 flex items-center">
              <ShieldAlert className="mr-2.5 h-4.5 w-4.5" />
              Danger Zone
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Reset the local session cache database and restore default mock data for tasks, users, and activities.
            </p>
            <div className="pt-2">
              <button
                onClick={clearCache}
                disabled={isSyncing}
                className="inline-flex h-9 items-center justify-center rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white hover:bg-rose-700 transition"
              >
                {isSyncing ? (
                  <>
                    <RefreshCw className="mr-2 h-3.5 w-3.5 animate-spin" /> Resetting Workspace...
                  </>
                ) : (
                  "Reset Local Workspace Cache"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
