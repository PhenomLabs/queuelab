# QueueLab

[Open the interactive simulator](https://phenomlabs.github.io/queuelab/)

What happens when a queue receives 30 jobs a second and only 10 workers are available? Try **Traffic spike**, wait 10 simulated seconds, then select **Drain queue**. The 200 waiting jobs should clear in five seconds.

## Model

Each simulated second, due retries join the FIFO queue before new arrivals. Each worker handles one job. A failed attempt goes to a delayed queue for 1, 2, 4, … seconds, or to the dead-letter queue if the retry budget is exhausted. Changes to settings apply to the next tick, including for existing jobs. The chart counts both ready and delayed jobs.

The simulation checks the accounting identity in tests:

    submitted = ready + delayed + completed + dead letters

This is a teaching model. It uses independent random failures, fixed service times and an in-memory queue. Browser timer throttling can slow simulated time. At 100,000 pending jobs, stop arrivals to continue draining.

## Run locally

Serve this directory with `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000.
Run `node --test` with Node 22+. No dependencies or external services required.
