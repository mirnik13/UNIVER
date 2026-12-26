"""Offline consistency checks; does not substitute Kubernetes API validation."""
from pathlib import Path
import yaml

root=Path(__file__).resolve().parents[1]/'k8s'
objects=[o for path in root.glob('*.yaml') for o in yaml.safe_load_all(path.read_text(encoding='utf-8')) if o]
lookup={(o['kind'],o['metadata']['name']):o for o in objects}
deployment=lookup['Deployment','riot-server']
service=lookup['Service','riot-server']
config=lookup['ConfigMap','riot-config']['data']
pod=deployment['spec']['template']
container=pod['spec']['containers'][0]
assert service['spec']['selector']==pod['metadata']['labels']==deployment['spec']['selector']['matchLabels']
assert service['spec']['ports'][0]['targetPort']==container['ports'][0]['name']
assert int(config['SERVER_PORT'])==container['ports'][0]['containerPort']
assert container['image']=='riot-server:lab9'
for variable in container['env']:
    ref=variable.get('valueFrom',{}).get('configMapKeyRef')
    if ref: assert ref['name']=='riot-config' and ref['key'] in config
assert container['startupProbe']['tcpSocket']['port']=='tcp'
assert lookup['StatefulSet','rental-db']['spec']['volumeClaimTemplates']
assert all(o['metadata'].get('namespace')=='lab9' for o in objects if o['kind']!='Namespace')
print(f'PASS: {len(objects)} YAML resources parsed; selectors, ports, ConfigMap, namespace and PVC consistent')
