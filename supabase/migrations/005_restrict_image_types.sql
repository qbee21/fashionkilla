update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png'],
    file_size_limit = 10485760
where id in ('public-media', 'private-media');
