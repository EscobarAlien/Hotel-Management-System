const { json } = require('body-parser');
const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults({
    // This is the clean way to set limits in version 0.17.4
    bodyParser: true
});

// IMPORTANT: Set the limit via the internal express instance
server.use(jsonServer.bodyParser);
server.use((req, res, next) => {
    if (req.method === 'POST') {
        // This allows larger payloads for photography
        req.body.limit = '50mb';
    }
    next();
});

server.use(middlewares);
server.use(router);

const IP_ADDR = '192.168.1.27';
server.listen(3000, IP_ADDR, () => {
    console.log('-----------------------------------------');
    console.log('HotelHut Elite Database is LIVE');
    console.log(`Endpoint: http://${IP_ADDR}:3000/hotelsRooms`);
    console.log('-----------------------------------------');
});