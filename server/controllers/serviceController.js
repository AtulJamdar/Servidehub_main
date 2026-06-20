import Service from '../models/Service.js';

// ─── @route   GET /api/services ──────────────────────────────
// ─── @access  Public
const getAllServices = async (req, res, next) => {
  try {
    const { category, city, search, page = 1, limit = 10 } = req.query;

    const query = { isActive: true };

    if (category) query.category = category;
    if (city) query.city = new RegExp(city, 'i');
    if (search) query.$text = { $search: search };

    const skip = (Number(page) - 1) * Number(limit);

    const [services, total] = await Promise.all([
      Service.find(query)
        .populate('provider', 'name avatar city providerProfile.rating')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Service.countDocuments(query),
    ]);

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      services,
    });
  } catch (error) {
    next(error);
  }
};

// ─── @route   GET /api/services/:id ──────────────────────────
// ─── @access  Public
const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('provider', 'name avatar city phone providerProfile');

    if (!service || !service.isActive) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    res.json({ success: true, service });
  } catch (error) {
    next(error);
  }
};

// ─── @route   POST /api/services ─────────────────────────────
// ─── @access  Private (provider only)
const createService = async (req, res, next) => {
  try {
    const { title, description, category, price, priceUnit, city, availability, images } = req.body;

    const service = await Service.create({
      title, description, category, price, priceUnit, city,
      availability, images,
      provider: req.user._id,
    });

    res.status(201).json({ success: true, message: 'Service created', service });
  } catch (error) {
    next(error);
  }
};

// ─── @route   PUT /api/services/:id ──────────────────────────
// ─── @access  Private (provider — own listing only)
const updateService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this listing.' });
    }

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: 'Service updated', service: updatedService });
  } catch (error) {
    next(error);
  }
};

// ─── @route   DELETE /api/services/:id ───────────────────────
// ─── @access  Private (provider/admin)
const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    service.isActive = false;
    await service.save();

    res.json({ success: true, message: 'Service removed.' });
  } catch (error) {
    next(error);
  }
};

// ─── @route   GET /api/services/provider/my-listings ─────────
// ─── @access  Private (provider)
const getMyListings = async (req, res, next) => {
  try {
    const services = await Service.find({ provider: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, services });
  } catch (error) {
    next(error);
  }
};

export { getAllServices, getServiceById, createService, updateService, deleteService, getMyListings };
