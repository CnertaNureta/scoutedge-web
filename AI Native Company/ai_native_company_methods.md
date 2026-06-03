# Building an AI-Native Company: The "Self-Evolving COO"

Based on the YC F25 talk by **Ayush Garg**, founder of **AnswerThis**, this document details how they achieved **$2M+ ARR with only 2 full-time employees** by building and employing a self-evolving AI operations agent (the "Self-Evolving COO").

---

## 🎥 Slide Presentation Keyframes

Use the interactive carousel below to browse the 9 key PPT slides extracted directly from the video.

````carousel
![01. Title Slide: The Self-Evolving COO](/Users/clawstack/.gemini/antigravity/brain/50c57dff-953f-4332-a9e5-abfd5efe6998/all_slides/slide_00_time_00_01.png)
<!-- slide -->
![02. What it does: One agent. All our ops.](/Users/clawstack/.gemini/antigravity/brain/50c57dff-953f-4332-a9e5-abfd5efe6998/all_slides/slide_01_time_00_44.png)
<!-- slide -->
![03. What it unlocks: Ask anything.](/Users/clawstack/.gemini/antigravity/brain/50c57dff-953f-4332-a9e5-abfd5efe6998/all_slides/slide_02_time_01_04.png)
<!-- slide -->
![04. Piece 1: Claude Code in Python](/Users/clawstack/.gemini/antigravity/brain/50c57dff-953f-4332-a9e5-abfd5efe6998/all_slides/slide_03_time_01_25.png)
<!-- slide -->
![05. Piece 2: Read-only mirror](/Users/clawstack/.gemini/antigravity/brain/50c57dff-953f-4332-a9e5-abfd5efe6998/all_slides/slide_04_time_02_19.png)
<!-- slide -->
![06. Piece 3: It writes its own tools](/Users/clawstack/.gemini/antigravity/brain/50c57dff-953f-4332-a9e5-abfd5efe6998/all_slides/slide_05_time_03_13.png)
<!-- slide -->
![07. Piece 4: Editable instructions.md](/Users/clawstack/.gemini/antigravity/brain/50c57dff-953f-4332-a9e5-abfd5efe6998/all_slides/slide_06_time_03_51.png)
<!-- slide -->
![08. All together: We just talk to it.](/Users/clawstack/.gemini/antigravity/brain/50c57dff-953f-4332-a9e5-abfd5efe6998/all_slides/slide_07_time_04_21.png)
<!-- slide -->
![09. How to copy: Copy this structure](/Users/clawstack/.gemini/antigravity/brain/50c57dff-953f-4332-a9e5-abfd5efe6998/all_slides/slide_08_time_04_49.png)
````

---

## 🚀 Core Philosophy: Self-Evolution & Self-Extension

The key differentiator of this agent is that it is not built with a fixed set of capabilities. Instead, it is **self-extending**. When the agent encounters a repeated operational task it does not know how to handle, it calls a coding subagent to write a new CLI tool for it. This tool becomes permanent and is added to the agent's library (which grew from a basic skeleton to over **44 custom-written tools**).

---

## 🛠️ The 4 Architectural Pillars

To build or copy this setup, Ayush recommends implementing the following 4 components:

```mermaid
graph TD
    A[Task Sources: Slack, Email, etc.] -->|Queue| B(Pillar 1: The Python Harness - Claude Code)
    B -->|Read-only context| C(Pillar 2: Data Mirror - DB & Codebase)
    B -->|Execute & Self-author| D(Pillar 3: Tools - Preloaded & Custom CLIs)
    B -->|Continuous alignment| E(Pillar 4: Behavior - instructions.md)
    E <-->|Slack conversation| F[Team / Founders]
```

### 1. The Harness: Claude Code CLI in Python
* **Concept**: Avoid building complex custom agent harnesses from scratch; it is not your product. Claude Code already excels at file inspection, command execution, and using CLIs.
* **Implementation**: Wrap Claude Code in a simple Python script. Hook incoming Slack messages, emails, or system triggers into a task queue. Run a continuous loop that pops tasks from the queue and executes them with Claude Code.

### 2. Data: Read-only Mirror of Codebase & Database
* **Concept**: The agent must understand your business logic (e.g., subscription tiers, database schemas, feature locations) to answer customer questions or triage bug reports.
* **Implementation**: 
  - Create a **SELECT-only read-only replica** of your database.
  - Sync a **read-only mirror of your codebase** via a cron job on every release.
  - **CRITICAL**: Strip out `.env` files and credentials.
  - Because it has access to the actual code, the agent can answer highly specific customer queries by reading the codebase.

### 3. Tools: Preloaded CLIs + Self-Authoring Subagent
* **Concept**: The agent interacts with external systems using command-line tools (CLIs).
* **Implementation**:
  - Preload CLIs for tools your business uses (e.g., Stripe, Intercom, Fathom).
  - Provide a **general coding agent CLI** that has write access *only* to the tools directory.
  - If a requested task fails because a tool is missing, the main agent instructs the coding subagent to write a Python script (CLI tool), write tests, run them, and commit/save the tool. It is then permanently available for all future turns.

### 4. Behavior: The `instructions.md` Memory Loop
* **Concept**: Guide the agent's behavior and operational policies through text rather than code changes, pull requests, or deployments.
* **Implementation**:
  - Maintain a markdown file (`instructions.md`) loaded as the system prompt on every execution loop.
  - Allow the agent to edit this file.
  - When a founder notices a mistake (e.g., "don't refund enterprise accounts automatically"), they send a Slack message to the agent. The agent updates its own `instructions.md` with the new rule, committing the change. The error never repeats.

---

## 🧠 The "Three Memories" Framework

An effective operational agent requires three distinct types of memory:

| Memory Type | Content | Implementation | Purpose |
| :--- | :--- | :--- | :--- |
| **Factual Memory** | Database schemas, codebase, operational setup | Read-only database replica + codebase mirror | Knowing *what* the business logic is and *where* data lives. |
| **Behavioral Memory** | Business policies, edge cases, guidelines, feedback | Editable `instructions.md` system prompt | Aligning with the founders' preferences and rules. |
| **Procedural Memory** | Execution steps, API calls, scripts | Permanent CLI tool library written by coding agent | Executing actions and connecting with SaaS tools. |

---

> [!TIP]
> **How to Replicate**:
> 1. Set up a Python task runner using Claude Code CLI.
> 2. Feed it a read-only copy of your codebase and database.
> 3. Provide CLIs for Stripe, Intercom, etc., alongside a coding CLI.
> 4. Create an `instructions.md` file that the agent can read and edit on every turn.
> 5. Connect it to your team's Slack/email channels.
