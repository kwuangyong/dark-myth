"""Run a command, report wall time, CPU time (user+sys), peak RSS of the whole process group, nproc.
usage: python3 measure.py <label> <cmd...>"""
import sys, os, time, subprocess, threading, resource
label = sys.argv[1]; cmd = sys.argv[2:]
peak = [0]; stop = [False]
def group_rss(pgid):
    tot = 0
    for d in os.listdir('/proc'):
        if not d.isdigit(): continue
        try:
            with open(f'/proc/{d}/stat') as f: st = f.read().rsplit(')', 1)[1].split()
            if int(st[2]) != pgid: continue
            with open(f'/proc/{d}/status') as f:
                for ln in f:
                    if ln.startswith('VmRSS:'): tot += int(ln.split()[1]); break
        except Exception: pass
    return tot
def sample(pgid):
    while not stop[0]:
        peak[0] = max(peak[0], group_rss(pgid)); time.sleep(0.2)
t0 = time.time()
p = subprocess.Popen(cmd, start_new_session=True)
th = threading.Thread(target=sample, args=(p.pid,), daemon=True); th.start()
rc = p.wait(); stop[0] = True; th.join(); wall = time.time() - t0
ru = resource.getrusage(resource.RUSAGE_CHILDREN)
print(f'[measure] {label}: wall {wall:.1f}s  cpu {ru.ru_utime + ru.ru_stime:.1f}s (user {ru.ru_utime:.1f} + sys {ru.ru_stime:.1f})  '
      f'peak RSS group {peak[0] / 1024:.0f} MB  largest single process {ru.ru_maxrss / 1024:.0f} MB  nproc {os.cpu_count()}  rc {rc}', flush=True)
sys.exit(rc)
