const Pet = require('../models/Pet');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

exports.getPets = async (req, res) => {
  try {
    const { search, mood, species } = req.query;
    const filter = {};

    if (mood && String(mood).trim()) {
      filter.mood = String(mood).trim();
    }
    if (species && String(species).trim()) {
      filter.species = new RegExp(escapeRegex(String(species).trim()), 'i');
    }
    if (search && String(search).trim()) {
      const q = escapeRegex(String(search).trim());
      const rx = new RegExp(q, 'i');
      filter.$or = [{ name: rx }, { species: rx }, { notes: rx }];
    }

    const pets = await Pet.find(filter).sort({ createdAt: -1 });
    res.json(pets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createPet = async (req, res) => {
  try {
    const { name, species, mood, age, notes } = req.body;
    if (!name || !species || !mood || age === undefined || age === null) {
      return res.status(400).json({
        message: 'Faltan campos: name, species, mood, age son obligatorios.',
      });
    }
    const numAge = Number(age);
    if (Number.isNaN(numAge) || numAge < 0) {
      return res.status(400).json({ message: 'La edad debe ser un número >= 0.' });
    }
    let notesStr = '';
    if (notes !== undefined && notes !== null) {
      notesStr = String(notes).trim().slice(0, 500);
    }
    const pet = await Pet.create({
      name: String(name).trim(),
      species: String(species).trim(),
      mood: String(mood).trim(),
      age: numAge,
      notes: notesStr,
    });
    res.status(201).json(pet);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updatePet = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = {};
    if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
    if (req.body.species !== undefined)
      updates.species = String(req.body.species).trim();
    if (req.body.mood !== undefined) updates.mood = String(req.body.mood).trim();
    if (req.body.age !== undefined) {
      const numAge = Number(req.body.age);
      if (Number.isNaN(numAge) || numAge < 0) {
        return res.status(400).json({ message: 'La edad debe ser un número >= 0.' });
      }
      updates.age = numAge;
    }
    if (req.body.notes !== undefined) {
      updates.notes =
        req.body.notes === null ? '' : String(req.body.notes).trim().slice(0, 500);
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No hay campos para actualizar.' });
    }
    const pet = await Pet.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!pet) {
      return res.status(404).json({ message: 'Mascota no encontrada.' });
    }
    res.json(pet);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'ID inválido.' });
    }
    res.status(500).json({ message: err.message });
  }
};

exports.deletePet = async (req, res) => {
  try {
    const { id } = req.params;
    const pet = await Pet.findByIdAndDelete(id);
    if (!pet) {
      return res.status(404).json({ message: 'Mascota no encontrada.' });
    }
    res.json({ message: 'Mascota eliminada.', id: pet._id });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'ID inválido.' });
    }
    res.status(500).json({ message: err.message });
  }
};
