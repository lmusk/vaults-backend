import { Server, Socket } from 'socket.io';
import { Make_sesion } from './user.service';

const LiveRate = (io: Server): void => {
  console.log('---------- live rate ----------');
  io.on('connection', (socket: Socket) => {
    const query: any = socket.handshake.query;
    if (query.userid) {
      Make_sesion({
        userid: query.userid,
        socketid: socket.id
      })
    }
    socket.on('disconnect', function () {
    });
  });
  
};
export { LiveRate };
