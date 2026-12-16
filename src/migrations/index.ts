import * as migration_20261010_173500_initial from './20261010_173500_initial';
import * as migration_20261011_041156_catalogue_and_enquiries from './20261011_041156_catalogue_and_enquiries';
import * as migration_20261011_043823_enquiry_flow from './20261011_043823_enquiry_flow';
import * as migration_20261011_142912_media_storage_fields from './20261011_142912_media_storage_fields';
import * as migration_20261011_173956_site_hero_image from './20261011_173956_site_hero_image';
import * as migration_20261215_171712_site_copy_and_starting_prices from './20261215_171712_site_copy_and_starting_prices';
import * as migration_20261215_190000_import_real_menus from './20261215_190000_import_real_menus';
import * as migration_20261216_150258_chat_or_call_wording from './20261216_150258_chat_or_call_wording';

export const migrations = [
  {
    up: migration_20261010_173500_initial.up,
    down: migration_20261010_173500_initial.down,
    name: '20261010_173500_initial',
  },
  {
    up: migration_20261011_041156_catalogue_and_enquiries.up,
    down: migration_20261011_041156_catalogue_and_enquiries.down,
    name: '20261011_041156_catalogue_and_enquiries',
  },
  {
    up: migration_20261011_043823_enquiry_flow.up,
    down: migration_20261011_043823_enquiry_flow.down,
    name: '20261011_043823_enquiry_flow',
  },
  {
    up: migration_20261011_142912_media_storage_fields.up,
    down: migration_20261011_142912_media_storage_fields.down,
    name: '20261011_142912_media_storage_fields',
  },
  {
    up: migration_20261011_173956_site_hero_image.up,
    down: migration_20261011_173956_site_hero_image.down,
    name: '20261011_173956_site_hero_image',
  },
  {
    up: migration_20261215_171712_site_copy_and_starting_prices.up,
    down: migration_20261215_171712_site_copy_and_starting_prices.down,
    name: '20261215_171712_site_copy_and_starting_prices',
  },
  {
    up: migration_20261215_190000_import_real_menus.up,
    down: migration_20261215_190000_import_real_menus.down,
    name: '20261215_190000_import_real_menus',
  },
  {
    up: migration_20261216_150258_chat_or_call_wording.up,
    down: migration_20261216_150258_chat_or_call_wording.down,
    name: '20261216_150258_chat_or_call_wording'
  },
];
