"""Real TCP/SQL checks in an isolated LocalDB instance. Run after dotnet build."""
import concurrent.futures
import json
import os
from pathlib import Path
import socket
import subprocess
import time

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT.parent / 'verification'
OUT.mkdir(exist_ok=True)
env = dict(os.environ, RENTAL_DB_CONNECTION=r'Server=(localdb)\Lab9Verification;Integrated Security=True;TrustServerCertificate=True;Connect Timeout=3',
           RENTAL_DB_PREFIX='Lab9Verify20261130', APP_MODE='kubernetes')
processes, logs = [], []
results = []
for port in [15000, 15001]:
    (OUT / f'server-{port}.log').write_text('', encoding='utf-8')

def start(port):
    log = open(OUT / f'server-{port}.log', 'a', encoding='utf-8')
    logs.append(log)
    process = subprocess.Popen(['dotnet', str(ROOT / 'Server/bin/Debug/net8.0/Server.dll')],
        env=dict(env, SERVER_PORT=str(port), POD_NAME=f'local-check-{port}'), stdout=log, stderr=subprocess.STDOUT)
    processes.append(process)
    return process

def wait(port):
    for _ in range(90):
        try:
            with socket.create_connection(('127.0.0.1', port), timeout=1): return
        except OSError: time.sleep(1)
    raise RuntimeError(f'Server {port} did not start')

def request(port, operation, data):
    with socket.create_connection(('127.0.0.1', port), timeout=5) as s:
        s.settimeout(40)
        s.sendall((json.dumps(dict(Operation=operation, Data=data))+'\n').encode())
        return json.loads(s.makefile('rb').readline())

def check(name, action):
    action()
    results.append(dict(test=name, result='PASS'))
    print('[PASS]', name, flush=True)

def require(condition, message):
    if not condition: raise AssertionError(message)

def malformed():
    with socket.create_connection(('127.0.0.1',15000),timeout=5) as s:
        s.sendall(b'{broken\nnull\n')
        reader=s.makefile('rb')
        require(json.loads(reader.readline())['ErrorCode']=='INVALID_JSON','Expected INVALID_JSON')
        require(json.loads(reader.readline())['ErrorCode']=='INVALID_REQUEST','Expected INVALID_REQUEST')

def race():
    data=dict(customerName='Ivan Petrov',carModel='Toyota Corolla',fromDate='2027-01-01',toDate='2027-01-05')
    with concurrent.futures.ThreadPoolExecutor() as pool:
        responses=list(pool.map(lambda p:request(p,'CreateRental',data),[15000,15001]))
    winners=[r for r in responses if r['Success']]
    require(len(winners)==1,f'Expected exactly one rental, got {responses}')
    require(request(15001,'ReturnCar',dict(rentalId=winners[0]['Data']['RentalId']))['Success'],'Return across processes failed')

def persistence():
    r=request(15000,'CreateRental',dict(customerName='Ivan Petrov',carModel='Honda Civic',fromDate='2027-01-01',toDate='2027-01-05'))
    require(r['Success'],str(r))
    processes[0].terminate(); processes[0].wait(timeout=10)
    start(15000); wait(15000)
    require(not request(15000,'SearchCar',dict(model='Honda Civic'))['Data']['IsAvailable'],'Rental lost after restart')
    require(request(15001,'CancelRental',dict(rentalId=r['Data']['RentalId']))['Success'],'Cancel after restart failed')

try:
    # Start simultaneously: exercises the database initialization lock as well.
    start(15000); start(15001); wait(15000); wait(15001)
    completed=subprocess.run(['dotnet',str(ROOT/'Tests/bin/Debug/net8.0/Lab01.Tests.dll'),'integration'],
        env=dict(env,SERVER_PORT='15000'),capture_output=True,encoding='utf-8',timeout=180)
    (OUT/'integration.log').write_text(completed.stdout+completed.stderr,encoding='utf-8')
    require(completed.returncode==0,'Integration failed, see integration.log')
    check('Domain integration suite',lambda:None)
    check('Malformed JSON and null over TCP',malformed)
    check('Two processes cannot rent the same car',race)
    check('Persistence after process replacement',persistence)
    completed=subprocess.run(['dotnet',str(ROOT/'Tests/bin/Debug/net8.0/Lab01.Tests.dll'),'db-unavailable-handler'],
        env=env,capture_output=True,encoding='utf-8',timeout=30)
    (OUT/'db-down.log').write_text(completed.stdout+completed.stderr,encoding='utf-8')
    require(completed.returncode==0,'Database outage handler check failed')
    results.append(dict(test='DATABASE_UNAVAILABLE handler with unreachable SQL endpoint',result='PASS'))
    check('Final request after experiments',lambda:require(request(15000,'SearchCar',dict(model='Toyota Corolla'))['Success'],'Final request failed'))
finally:
    for p in processes:
        if p.poll() is None: p.terminate(); p.wait(timeout=10)
    for log in logs: log.close()
    (OUT/'local-results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
