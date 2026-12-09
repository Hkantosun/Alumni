/**
 * Zero-dependency multipart/form-data parser for file uploads + text fields.
 */

function parseMultipart(req, { maxBytes = 10 * 1024 * 1024 } = {}) {
  return new Promise((resolve, reject) => {
    const contentType = req.headers['content-type'] || '';
    const match = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
    if (!match) {
      return reject(new Error('Geçersiz dosya yükleme isteği (multipart boundary bulunamadı).'));
    }

    const boundary = match[1] || match[2];
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        req.destroy();
        return reject(new Error(`Dosya boyutu izin verilen sınırı (${Math.round(maxBytes / (1024 * 1024))} MB) aşıyor.`));
      }
      chunks.push(chunk);
    });

    req.on('error', (err) => reject(err));

    req.on('end', () => {
      const bodyBuffer = Buffer.concat(chunks);
      const boundaryBuf = Buffer.from(`--${boundary}`);
      const fields = {};
      const files = {};
      const fileList = [];

      let pos = bodyBuffer.indexOf(boundaryBuf);
      while (pos !== -1) {
        const partStart = pos + boundaryBuf.length;
        // End boundary: --boundary--
        if (bodyBuffer.slice(partStart, partStart + 2).toString('utf8') === '--') {
          break;
        }

        const nextBoundary = bodyBuffer.indexOf(boundaryBuf, partStart);
        if (nextBoundary === -1) break;

        // Trim leading CRLF and trailing CRLF
        let rawPart = bodyBuffer.slice(partStart, nextBoundary);
        if (rawPart.slice(0, 2).toString('utf8') === '\r\n') {
          rawPart = rawPart.slice(2);
        }
        if (rawPart.slice(-2).toString('utf8') === '\r\n') {
          rawPart = rawPart.slice(0, -2);
        }

        const headerEnd = rawPart.indexOf(Buffer.from('\r\n\r\n'));
        if (headerEnd !== -1) {
          const headerText = rawPart.slice(0, headerEnd).toString('utf8');
          const contentBuf = rawPart.slice(headerEnd + 4);

          const nameMatch = headerText.match(/name="([^"]+)"/i);
          const filenameMatch = headerText.match(/filename="([^"]*)"/i);
          const typeMatch = headerText.match(/content-type:\s*([^\r\n]+)/i);

          if (nameMatch) {
            const fieldName = nameMatch[1];
            if (filenameMatch) {
              const originalName = filenameMatch[1];
              if (originalName && contentBuf.length > 0) {
                const file = {
                  fieldName,
                  originalName,
                  mimeType: typeMatch ? typeMatch[1].trim().toLowerCase() : 'application/octet-stream',
                  size: contentBuf.length,
                  buffer: contentBuf
                };
                // files[name] is the first file of a field; fileList has every file, in order
                if (!files[fieldName]) files[fieldName] = file;
                fileList.push(file);
              }
            } else if (fields[fieldName] === undefined) {
              fields[fieldName] = contentBuf.toString('utf8');
            } else {
              // A repeated field (several checkboxes of one name) becomes an array
              fields[fieldName] = [].concat(fields[fieldName], contentBuf.toString('utf8'));
            }
          }
        }

        pos = nextBoundary;
      }

      resolve({ fields, files, fileList });
    });
  });
}

module.exports = { parseMultipart };
