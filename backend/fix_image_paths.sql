UPDATE books 
SET 
  cover_image_thumbnail = REPLACE(REPLACE(cover_image_thumbnail, '\\', '/'), '//', '/'),
  cover_image_small = REPLACE(REPLACE(cover_image_small, '\\', '/'), '//', '/'),
  cover_image_medium = REPLACE(REPLACE(cover_image_medium, '\\', '/'), '//', '/'),
  cover_image_large = REPLACE(REPLACE(cover_image_large, '\\', '/'), '//', '/')
WHERE cover_image_thumbnail LIKE '%\\%' 
   OR cover_image_small LIKE '%\\%' 
   OR cover_image_medium LIKE '%\\%' 
   OR cover_image_large LIKE '%\\%';
