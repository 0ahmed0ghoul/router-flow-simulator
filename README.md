# Router Flow Simulator

# Build a Network Router Simulator Dashboard

Create a modern, professional, interactive web application called **Router Simulator – M/M/1/K Queueing Model**.

This is an academic project for a Master's degree in Networks and Distributed Systems. Its purpose is to simulate a network router with one processing unit and a limited-capacity FIFO queue.

## 1. Technology stack

Use:
- React.js
- TypeScript
- Tailwind CSS
- Recharts for graphs
- Lucide React for icons

Build a clean, component-based architecture with reusable components.

The frontend will eventually communicate with a separate Python FastAPI backend through REST API endpoints.

For now, build the complete frontend with realistic sample data and a clearly separated API service layer. Do not implement the actual simulation mathematics in JavaScript.

## 2. Design requirements

Create a professional network engineering dashboard.

Design direction:
- Modern dark dashboard.
- Deep navy background.
- Subtle borders and carefully selected accent colors.
- Green for accepted/delivered packets.
- Red for rejected packets.
- Blue for packet movement and network connections.
- Excellent typography and spacing.
- Responsive layout, especially for desktop screens.

Avoid excessive gradients, unnecessary animations, and oversized cards.

The application should look like a real network monitoring and simulation tool.

## 3. Main layout

Create a dashboard with the following sections:

### A. Header
- Application name: Router Simulator.
- Subtitle: Source → Router → Destination (M/M/1/K).
- Simulation status indicator: Idle / Running / Paused / Completed.
- Reset button.

### B. Parameters panel (left sidebar)

Provide interactive controls for:

1. Arrival rate λ (packets/second).
   - Default: 0.5
   - Slider and numeric input.

2. Service rate μ (packets/second).
   - Default: 1.0
   - Slider and numeric input.

3. Router capacity K (packets).
   - Default: 3
   - Integer slider and numeric input.

4. Number of packets N.
   - Default: 50
   - Slider and numeric input.

5. Random seed.
   - Numeric input.

Add:
- Auto-update checkbox.
- Run simulation button.
- Reset button.

Display the traffic intensity:
ρ = λ / μ

Display the theoretical packet loss probability.

Validate inputs:
- λ must be greater than zero.
- μ must be greater than zero.
- K must be at least 1.
- N must be a positive integer.

### C. Performance indicators

At the top of the main dashboard, display five KPI cards:

1. Average queue waiting time TQ (seconds).
2. Average time in system T (seconds).
3. Packet loss probability PK (percentage).
4. Rejected packets / total packets.
5. Maximum waiting queue length.

Also display:
- Accepted packets.
- Rejected packets.
- Throughput (packets/second).
- Server utilization.

### D. Network visualization

Create a large interactive network diagram.

The diagram must contain:

SOURCE → ROUTER → DESTINATION

SOURCE:
- Display arrival rate λ.
- Display total packets sent.
- Display lost packets.

ROUTER:
- Display router capacity K.
- Show K-1 waiting positions.
- Show one processing server.
- Show the current number of packets inside the router.
- Show whether the router is full.

DESTINATION:
- Display the number of delivered packets.

Packet visualization:
- Represent packets as small square elements.
- Animate packets traveling from the source to the router.
- Animate accepted packets entering the FIFO queue.
- Animate packets moving from the queue into the processing server.
- Animate processed packets traveling to the destination.
- When the router is full, show rejected packets bouncing away from the router with a red cross.

Include animation speed control.

Provide Start, Pause and Reset animation controls.

The animation must only visualize simulation results. Changing animation speed must never change simulation results.

### E. Performance graphs

Create two graphs using Recharts.

GRAPH 1: Number of packets in the router N(t)

- Use a step-like chart.
- X-axis: Time (seconds).
- Y-axis: Number of packets.
- Show the capacity K as a horizontal reference line.
- Show the theoretical mean number of packets N as another reference line.
- Use integer ticks on the Y-axis.

GRAPH 2: Waiting time per packet

- Use a scatter plot.
- X-axis: Packet ID.
- Y-axis: Waiting time (seconds).
- Accepted packets should appear as blue or green points.
- Rejected packets should appear as red crosses.
- Display the average theoretical or simulated queue waiting time as a reference line.

Both graphs must have:
- Titles.
- Legends.
- Axis labels and units.
- Responsive dimensions.
- Automatically adjusted axes.

### F. Packet table

Create a detailed, scrollable table with these columns:

- ID
- Arrival time
- Status
- Start time
- Service duration
- Departure time
- Waiting time

Requirements:
- Accepted packets should have a subtle green status indicator.
- Rejected packets should be highlighted in red.
- Rejected packet fields for start time, service duration, departure time and waiting time should display "-".
- Add a filter to display all packets or rejected packets only.
- Add a summary showing total, accepted and rejected packets.
- Highlight the packet currently being animated.

## 4. Simulation controls and behavior

The frontend must be prepared to communicate with a Python backend.

Create a centralized API service file, for example:

src/services/simulationApi.ts

Use the following API contract:

POST /api/simulate

Request JSON:

{
  "lambda": 0.5,
  "mu": 1.0,
  "K": 3,
  "N": 50,
  "seed": 42,
  "replications": 100
}

The backend will return:
- Packet records.
- Accepted and rejected counts.
- Simulation duration.
- Packet loss probability.
- Average queue waiting time.
- Average time in system.
- Maximum queue length.
- Throughput.
- Server utilization.
- Time-series data for the first graph.
- Waiting-time data for the second graph.
- Theoretical M/M/1/K metrics.
- Confidence intervals for packet loss and waiting time.

POST /api/theory

Request JSON:

{
  "lambda": 0.5,
  "mu": 1.0,
  "K": 3
}

This endpoint will return theoretical M/M/1/K performance metrics.

Keep API requests and response handling isolated from UI components.

Use a configurable API base URL through an environment variable.

Until the backend is connected, use clearly identified mock data so the interface can be previewed.

Do not pretend that mock data represents a real simulation.

## 5. Important mathematical concepts

The interface should display these formulas where appropriate:

Traffic intensity:

ρ = λ / μ

Theoretical state probabilities:

For ρ ≠ 1:

Pn = ((1 - ρ) × ρ^n) / (1 - ρ^(K+1))

For ρ = 1:

Pn = 1 / (K + 1)

Theoretical packet loss probability:

PK = probability that the router contains K packets.

Effective arrival rate:

λeff = λ × (1 - PK)

Make a small expandable Theory section explaining these concepts.

## 6. Code organization

Organize the application into reusable components:

- Header
- ParametersPanel
- PerformanceCards
- NetworkDiagram
- PacketAnimation
- SimulationControls
- PacketsInRouterChart
- WaitingTimeChart
- PacketTable
- TheoryPanel

Separate:
- UI components.
- Types and interfaces.
- API services.
- Simulation state management.

## 7. Final requirements

Build the actual functional frontend, not just a static screenshot.

All sliders, numeric inputs, filters, tabs and animation controls must work.

Use realistic mock data for the initial preview.

Make the dashboard visually polished and consistent.

Prioritize accuracy, clarity and usability over unnecessary visual effects.

The final result should resemble a professional network engineering simulation dashboard suitable for an academic Master's project presentation.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a8d261fc-76fe-4947-a50d-b555e285ccc4).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
