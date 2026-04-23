import express from 'express'
import { allDrivers, cleanup, driver_accept, driver_active, driver_cancelride, driver_clear, driver_history, driver_history_save, driver_pickupverify, driver_register, isdriverauth, loginDriver, onlineUpdate, registerDriver, RouteMap, updateLocation } from '../controllers/driverController.js'
import { ocr_feature } from '../api/ocr-api.js';
import protectDriver from '../middlewares/protectedDriver.js';


const driverRouter=express.Router()

driverRouter.post('/driverregister',driver_register)

/* ------------------------------------------------------------------------------- */

driverRouter.post('/driverregisternew',registerDriver)
driverRouter.post('/driverlogin',loginDriver)
driverRouter.get("/driverauth",protectDriver,isdriverauth)
driverRouter.post("/driveronline",protectDriver,onlineUpdate)
driverRouter.get("/driverhistory", protectDriver, driver_history)
driverRouter.post("/driversave",protectDriver,driver_history_save)




/* ------------------------------------------------------------------------------- */

driverRouter.get("/drivers", allDrivers);
driverRouter.post("/updatedriver",protectDriver,updateLocation)
driverRouter.delete('/cleanup',cleanup)
driverRouter.get('/routemap',RouteMap)
driverRouter.post('/ocr',ocr_feature)


/* ------------------------------------------------------------------------------- */

driverRouter.post('/accept',protectDriver,driver_accept);
driverRouter.post('/cancelride',driver_cancelride);
driverRouter.get('/active',protectDriver,driver_active);
driverRouter.post('/status',protectDriver,driver_pickupverify);
driverRouter.delete('/clear',protectDriver,driver_clear);






/* ------------------------------------------------------------------------------- */



export default driverRouter;