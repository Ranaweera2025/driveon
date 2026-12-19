const Owner = require('../models/Owner');

// @route POST /api/owners
const createOwner = async (req, res) => {
  try {
    const { NIC, name, address, email, contactNumber } = req.body;
    if (!NIC || !name || !email || !contactNumber) {
      return res.status(400).json({ message: 'Please fill all required fields' });
    }

    const exists = await Owner.findOne({ $or: [{ email }, { NIC }] });
    if (exists) return res.status(400).json({ message: 'Owner already exists' });

    // Validate contact number - must contain exactly 10 numbers
    if (!/^\d{10}$/.test(contactNumber)) {
      return res.status(400).json({ message: 'Contact number must contain exactly 10 numbers' });
    }

    // Validate NIC number - must contain exactly 10 numbers
    if (!/^\d{10}$/.test(NIC)) {
      return res.status(400).json({ message: 'NIC number must contain exactly 10 numbers' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const owner = await Owner.create({
      NIC, name, address, email, contactNumber,
      registeredBy: req.user.id,
    });
    res.status(201).json(owner);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/owners
const getAllOwners = async (req, res) => {
  try {
    const owners = await Owner.find()
      .populate('vehicles', 'licensePlate brand model')
      .sort({ createdAt: -1 });
    res.json(owners);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/owners/:id
const getOwnerById = async (req, res) => {
  try {
    const owner = await Owner.findById(req.params.id)
      .populate('vehicles');
    if (!owner) return res.status(404).json({ message: 'Owner not found' });
    res.json(owner);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route PUT /api/owners/:id
const updateOwner = async (req, res) => {
  try {
    const owner = await Owner.findById(req.params.id);
    if (!owner) return res.status(404).json({ message: 'Owner not found' });

    // Validate contact number if being updated - must contain exactly 10 numbers
    if (req.body.contactNumber !== undefined && !/^\d{10}$/.test(req.body.contactNumber)) {
      return res.status(400).json({ message: 'Contact number must contain exactly 10 numbers' });
    }

    // Validate NIC number if being updated - must contain exactly 10 numbers
    if (req.body.NIC !== undefined && !/^\d{10}$/.test(req.body.NIC)) {
      return res.status(400).json({ message: 'NIC number must contain exactly 10 numbers' });
    }

    // Validate email format if being updated
    if (req.body.email !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(req.body.email)) {
        return res.status(400).json({ message: 'Please provide a valid email address' });
      }
    }

    ['name', 'address', 'email', 'contactNumber', 'NIC'].forEach(f => {
      if (req.body[f] !== undefined) owner[f] = req.body[f];
    });
    owner.modifiedBy = req.user.id;
    const updated = await owner.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route DELETE /api/owners/:id
const deleteOwner = async (req, res) => {
  try {
    const owner = await Owner.findById(req.params.id);
    if (!owner) return res.status(404).json({ message: 'Owner not found' });
    await owner.deleteOne();
    res.json({ message: 'Owner deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createOwner, getAllOwners, getOwnerById, updateOwner, deleteOwner };
