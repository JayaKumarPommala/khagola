from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import json
from kernels6 import *
ROOT=Path(__file__).parent

def compute(d,state_sink=None):
 b=datetime.fromisoformat(d['birth']);s=datetime.fromisoformat(d['selected']);return evidence6(b,s,float(d['latitude']),float(d['longitude']),float(d['offset']),int(d.get('variant',535)),state_sink)
class Handler(BaseHTTPRequestHandler):
 def do_GET(self):
  if self.path!='/':self.send_error(404);return
  v=(ROOT/'index6.html').read_bytes();self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.end_headers();self.wfile.write(v)
 def do_POST(self):
  if self.path!='/calculate':self.send_error(404);return
  try:
   n=int(self.headers['Content-Length']);assert 0<n<65536;v=compute(json.loads(self.rfile.read(n)));status=200
  except Exception as e:v={'error':str(e)};status=400
  self.send_response(status);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(json.dumps(v,default=str).encode())
if __name__=='__main__':ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()
