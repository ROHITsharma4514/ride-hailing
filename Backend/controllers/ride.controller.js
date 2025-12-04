const rideService = require('../services/ride.service');
const { validationResult } = require('express-validator');
const mapService = require('../services/maps.service');
const { sendMessageToSocketId } = require('../socket');
const rideModel = require('../models/ride.model');


module.exports.createRide = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { userId, pickup, destination, vehicleType } = req.body;

    try {
        const ride = await rideService.createRide({ user: req.user._id, pickup, destination, vehicleType });
        res.status(201).json(ride);

        console.log('Ride created:', ride._id);

        try {
            const pickupCoordinates = await mapService.getAddressCoordinate(pickup);
            console.log('Pickup coordinates:', pickupCoordinates);

            const captainsInRadius = await mapService.getCaptainsInTheRadius(pickupCoordinates.ltd, pickupCoordinates.lng, 2);
            console.log('Captains found in radius:', captainsInRadius.length);

            ride.otp = ""

            const rideWithUser = await rideModel.findOne({ _id: ride._id }).populate('user');

            captainsInRadius.map(captain => {
                console.log(`Sending ride to captain ${captain._id}, socketId: ${captain.socketId}`);

                sendMessageToSocketId(captain.socketId, {
                    event: 'new-ride',
                    data: rideWithUser
                })
            })
        } catch (geoError) {
            console.error('Geocoding failed, sending ride to all online captains:', geoError.message);
            
            // Fallback: Send to all captains with socketId (online captains)
            try {
                const captainModel = require('../models/captain.model');
                const onlineCaptains = await captainModel.find({ socketId: { $exists: true, $ne: null } });
                console.log('Online captains found:', onlineCaptains.length);

                ride.otp = ""
                const rideWithUser = await rideModel.findOne({ _id: ride._id }).populate('user');

                onlineCaptains.forEach(captain => {
                    console.log(`Sending ride to captain ${captain._id}, socketId: ${captain.socketId}`);
                    sendMessageToSocketId(captain.socketId, {
                        event: 'new-ride',
                        data: rideWithUser
                    });
                });
            } catch (fallbackError) {
                console.error('Failed to notify captains:', fallbackError.message);
            }
        }

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: err.message });
    }

};

module.exports.getFare = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { pickup, destination } = req.query;

    try {
        const fare = await rideService.getFare(pickup, destination);
        return res.status(200).json(fare);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

module.exports.confirmRide = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId } = req.body;

    try {
        const ride = await rideService.confirmRide({ rideId, captain: req.captain });

        sendMessageToSocketId(ride.user.socketId, {
            event: 'ride-confirmed',
            data: ride
        })

        return res.status(200).json(ride);
    } catch (err) {

        console.log(err);
        return res.status(500).json({ message: err.message });
    }
}

module.exports.startRide = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId, otp } = req.query;

    try {
        const ride = await rideService.startRide({ rideId, otp, captain: req.captain });

        console.log(ride);

        sendMessageToSocketId(ride.user.socketId, {
            event: 'ride-started',
            data: ride
        })

        return res.status(200).json(ride);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

module.exports.endRide = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId } = req.body;

    try {
        const ride = await rideService.endRide({ rideId, captain: req.captain });

        sendMessageToSocketId(ride.user.socketId, {
            event: 'ride-ended',
            data: ride
        })



        return res.status(200).json(ride);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

module.exports.rejectRide = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId } = req.body;

    try {
        const ride = await rideService.rejectRide({ rideId, captain: req.captain });

        // Find other nearby captains and notify them
        const pickupCoordinates = await mapService.getAddressCoordinate(ride.pickup);
        const captainsInRadius = await mapService.getCaptainsInTheRadius(
            pickupCoordinates.ltd, 
            pickupCoordinates.lng, 
            2
        );

        const rideWithUser = await rideModel.findOne({ _id: ride._id }).populate('user');
        rideWithUser.otp = "";

        // Notify other available captains who haven't rejected
        captainsInRadius.forEach(captain => {
            if (!ride.rejectedCaptains.includes(captain._id) && captain._id.toString() !== req.captain._id.toString()) {
                sendMessageToSocketId(captain.socketId, {
                    event: 'new-ride',
                    data: rideWithUser
                });
            }
        });

        return res.status(200).json({ message: 'Ride rejected successfully' });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: err.message });
    }
}