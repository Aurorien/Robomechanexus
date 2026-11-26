// Max lengths mirror the database column definitions (varchar(n)).
export const createChipSchema = {
  name: { type: 'string', max: 200 }, // chip.chip_name
  use: { type: 'string', max: 1000 }, // chip.chip_use
  type: { type: 'string', max: 200 } // item_type.item_type_name
};

export const chipIdSchema = {
  id: { type: 'id' } // chip.chip_id (integer)
};
