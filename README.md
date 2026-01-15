# Support Rotation Scheduler

Generates a weekly support rota for a 4-person team (Steven, Simon, Christiaan, Manrich), accounting for alternating off Fridays. Fairness is achieved by maintaining independent rotations for off-Friday and normal weeks, and preventing consecutive week assignments for the same engineer.

## Usage

```
node src/scheduler.js --start 2026-01-12 --startEngineer Steven --offFriday true --weeks 12
```

- `--start`: Monday date for the first week (YYYY-MM-DD).
- `--startEngineer`: One of Steven, Simon, Christiaan, Manrich.
- `--offFriday`: Whether the first week is an off Friday (`true`/`false`). Alternates each week thereafter.
- `--weeks`: Number of weeks to generate (default: 26).
- `--weeks`: Number of weeks to generate (default: 26).

Example output:

```
Week of 2026-01-12 → 2026-01-16 | Off Friday: yes | Steven
Week of 2026-01-19 → 2026-01-23 | Off Friday: no  | Simon
...

 Fairness (total weeks this interval):
 - Steven: 3
 - Simon: 3
 - Christiaan: 3
 - Manrich: 3
```

## Notes

- The algorithm keeps separate fair queues for off-Friday and normal weeks, so off-Friday coverage is evenly distributed over time.
- Back-to-back assignments are avoided: if the next engineer would be the same as last week, the scheduler picks the next in the queue.
- A fairness summary shows how many weeks each engineer was on support in the generated interval.
