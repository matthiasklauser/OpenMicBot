"""Information-only CR10 serial diagnostic utility."""
import argparse
import time

QUERIES = ('M115', 'M503', 'M119', 'M114', 'M105')

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--list', action='store_true')
    p.add_argument('--port')
    p.add_argument('--baud', type=int, default=115200, choices=[115200,250000])
    args = p.parse_args()
    if not args.list and not args.port:
        p.error('Specify --list or --port')
    try:
        import serial
        from serial.tools import list_ports
    except ImportError:
        p.exit(1, 'Install pyserial using README instructions.\n')
    if args.list:
        for port in list_ports.comports():
            print(port.device, port.description)
        return
    print('Opening serial may reset the controller. Keep printer idle and clear.')
    try:
        with serial.Serial(args.port, args.baud, timeout=0.25, write_timeout=2) as conn:
            time.sleep(3)
            conn.reset_input_buffer()
            for command in QUERIES:
                print('\n>>>', command, flush=True)
                conn.write((command+'\n').encode('ascii'))
                deadline=time.monotonic()+5
                received=False
                while time.monotonic()<deadline:
                    line=conn.readline().decode('utf-8',errors='replace').strip()
                    if line:
                        received=True
                        print(line)
                        if line.lower().startswith(('ok','error','unknown command')):
                            break
                if not received:
                    print('No response; stopping. Check baud and port.')
                    break
    except (serial.SerialException, OSError) as exc:
        p.exit(1, 'Serial error: '+str(exc)+'\n')

if __name__ == '__main__':
    main()
