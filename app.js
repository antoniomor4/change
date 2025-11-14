// ============================================
// INTITERRA APART HOTEL - SISTEMA DE COTIZACIÓN
// Versión 2.0 - Con descarga PDF garantizada
// ============================================

// Datos del hotel Intiterra
const hotelData = {
  tarifasConfidenciales: [
    { tipo: 'Superior Matrimonial', capacidad: 2, precio: 59 },
    { tipo: 'Superior Doble', capacidad: 2, precio: 79 },
    { tipo: 'Superior Triple', capacidad: 3, precio: 100 },
    { tipo: 'Deluxe Matrimonial', capacidad: 2, precio: 79 },
    { tipo: 'Suite Matrimonial', capacidad: 2, precio: 110 },
    { tipo: 'Suite Premium', capacidad: 3, precio: 130 },
    { tipo: 'Dúplex Familiar', capacidad: 3, precio: 130 },
    { tipo: 'King Castle', capacidad: 4, precio: 193 }
  ],
  tarifasDirectas: [
    { tipo: 'Superior Matrimonial', capacidad: 2, precio: 78 },
    { tipo: 'Deluxe Matrimonial', capacidad: 2, precio: 95 },
    { tipo: 'Superior Doble', capacidad: 2, precio: 95 },
    { tipo: 'Superior Triple', capacidad: 3, precio: 134 },
    { tipo: 'Suite Matrimonial', capacidad: 2, precio: 134 },
    { tipo: 'Suite Premium', capacidad: 3, precio: 157 },
    { tipo: 'Dúplex Matrimonial', capacidad: 4, precio: 168 },
    { tipo: 'King Castle', capacidad: 5, precio: 258 }
  ],
  extras: {
    personaAdicional: 20,
    desayunoAdicional: 10,
    boxLunch: 10
  }
};

// Variables globales para almacenar estado
let cantidadesHabitaciones = {};
let currentTarifas = hotelData.tarifasConfidenciales;

// Inicializar aplicación
function init() {
  // Configurar fecha mínima como hoy
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('checkin').setAttribute('min', today);
  document.getElementById('checkout').setAttribute('min', today);
  
  // Event listeners
  document.getElementById('tipoTarifa').addEventListener('change', handleTarifaChange);
  document.getElementById('checkin').addEventListener('change', calcularNoches);
  document.getElementById('checkout').addEventListener('change', calcularNoches);
  document.getElementById('noches').addEventListener('input', calcularTotal);
  document.getElementById('personasAdicionales').addEventListener('input', calcularTotal);
  document.getElementById('desayunosAdicionales').addEventListener('input', calcularTotal);
  document.getElementById('boxLunch').addEventListener('input', calcularTotal);
  
  // Renderizar tabla inicial
  renderizarTablaHabitaciones();
}

function handleTarifaChange() {
  const tipoTarifa = document.getElementById('tipoTarifa').value;
  currentTarifas = tipoTarifa === 'confidencial' 
    ? hotelData.tarifasConfidenciales 
    : hotelData.tarifasDirectas;
  
  // Actualizar visibilidad de impuestos
  const impuestosRow = document.getElementById('impuestosRow');
  impuestosRow.style.display = tipoTarifa === 'confidencial' ? 'flex' : 'none';
  
  renderizarTablaHabitaciones();
}

function renderizarTablaHabitaciones() {
  const tbody = document.getElementById('roomsTableBody');
  tbody.innerHTML = '';
  
  currentTarifas.forEach((habitacion, index) => {
    const row = document.createElement('tr');
    const cantidad = cantidadesHabitaciones[habitacion.tipo] || 0;
    const noches = parseInt(document.getElementById('noches').value) || 1;
    const subtotal = habitacion.precio * cantidad * noches;
    
    row.innerHTML = `
      <td><strong>${habitacion.tipo}</strong></td>
      <td>${habitacion.capacidad} personas</td>
      <td><span class="price-badge">USD $${habitacion.precio.toFixed(2)}</span></td>
      <td>
        <input 
          type="number" 
          class="quantity-input" 
          min="0" 
          value="${cantidad}"
          onchange="actualizarCantidad('${habitacion.tipo}', this.value)"
        >
      </td>
      <td><strong>USD $${subtotal.toFixed(2)}</strong></td>
    `;
    
    tbody.appendChild(row);
  });
}

function actualizarCantidad(tipoHabitacion, cantidad) {
  cantidadesHabitaciones[tipoHabitacion] = parseInt(cantidad) || 0;
  calcularTotal();
  renderizarTablaHabitaciones();
}

function calcularNoches() {
  const checkin = document.getElementById('checkin').value;
  const checkout = document.getElementById('checkout').value;
  
  if (checkin && checkout) {
    const fechaIn = new Date(checkin);
    const fechaOut = new Date(checkout);
    const diffTime = fechaOut - fechaIn;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > 0) {
      document.getElementById('noches').value = diffDays;
      calcularTotal();
    }
  }
}

function calcularTotal() {
  const noches = parseInt(document.getElementById('noches').value) || 1;
  const tipoTarifa = document.getElementById('tipoTarifa').value;
  
  // Calcular subtotal habitaciones
  let subtotalHabitaciones = 0;
  currentTarifas.forEach(habitacion => {
    const cantidad = cantidadesHabitaciones[habitacion.tipo] || 0;
    subtotalHabitaciones += habitacion.precio * cantidad * noches;
  });
  
  // Calcular extras
  const personasAdicionales = parseInt(document.getElementById('personasAdicionales').value) || 0;
  const desayunosAdicionales = parseInt(document.getElementById('desayunosAdicionales').value) || 0;
  const boxLunch = parseInt(document.getElementById('boxLunch').value) || 0;
  
  const subtotalExtras = 
    (personasAdicionales * hotelData.extras.personaAdicional) +
    (desayunosAdicionales * hotelData.extras.desayunoAdicional) +
    (boxLunch * hotelData.extras.boxLunch);
  
  // Calcular total
  let total = subtotalHabitaciones + subtotalExtras;
  let impuestos = 0;
  
  if (tipoTarifa === 'confidencial') {
    impuestos = total * 0.20;
    total += impuestos;
  }
  
  // Actualizar UI
  document.getElementById('subtotalHabitaciones').textContent = `USD $${subtotalHabitaciones.toFixed(2)}`;
  document.getElementById('subtotalExtras').textContent = `USD $${subtotalExtras.toFixed(2)}`;
  document.getElementById('impuestos').textContent = `USD $${impuestos.toFixed(2)}`;
  document.getElementById('total').textContent = `USD $${total.toFixed(2)}`;
  
  renderizarTablaHabitaciones();
}

function mostrarError(mensaje) {
  const errorDiv = document.getElementById('errorMessage');
  errorDiv.textContent = mensaje;
  errorDiv.style.display = 'flex';
  setTimeout(() => {
    errorDiv.style.display = 'none';
  }, 6000);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function mostrarExito(mensaje) {
  const successDiv = document.getElementById('successMessage');
  successDiv.textContent = mensaje;
  successDiv.style.display = 'flex';
  setTimeout(() => {
    successDiv.style.display = 'none';
  }, 5000);
}

function mostrarAdvertencia(mensaje) {
  const warningDiv = document.getElementById('warningMessage');
  warningDiv.textContent = mensaje;
  warningDiv.style.display = 'flex';
  setTimeout(() => {
    warningDiv.style.display = 'none';
  }, 8000);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function generarPDF() {
  // Limpiar estados previos
  document.querySelectorAll('.form-input, .form-select').forEach(el => {
    el.classList.remove('error', 'success');
  });
  
  // Validaciones completas
  const agencia = document.getElementById('agencia').value.trim();
  const contacto = document.getElementById('contacto').value.trim();
  const email = document.getElementById('email').value.trim();
  const checkin = document.getElementById('checkin').value;
  const checkout = document.getElementById('checkout').value;
  
  let errores = [];
  
  if (!agencia) {
    errores.push('Nombre de Agencia');
    document.getElementById('agencia').classList.add('error');
  } else {
    document.getElementById('agencia').classList.add('success');
  }
  
  if (!contacto) {
    errores.push('Contacto');
    document.getElementById('contacto').classList.add('error');
  } else {
    document.getElementById('contacto').classList.add('success');
  }
  
  if (!email) {
    errores.push('Email');
    document.getElementById('email').classList.add('error');
  } else if (!email.includes('@') || !email.includes('.')) {
    mostrarError('Por favor ingrese un email válido (ejemplo: contacto@agencia.com)');
    document.getElementById('email').classList.add('error');
    return;
  } else {
    document.getElementById('email').classList.add('success');
  }
  
  if (!checkin) {
    errores.push('Fecha Check-in');
    document.getElementById('checkin').classList.add('error');
  } else {
    document.getElementById('checkin').classList.add('success');
  }
  
  if (!checkout) {
    errores.push('Fecha Check-out');
    document.getElementById('checkout').classList.add('error');
  } else {
    document.getElementById('checkout').classList.add('success');
  }
  
  if (errores.length > 0) {
    mostrarError(`⚠ Complete los siguientes campos obligatorios: ${errores.join(', ')}`);
    return;
  }
  
  // Verificar que hay habitaciones seleccionadas
  const hayHabitaciones = Object.values(cantidadesHabitaciones).some(cant => cant > 0);
  if (!hayHabitaciones) {
    mostrarError('⚠ Por favor seleccione al menos una habitación antes de generar el PDF.');
    return;
  }
  
  // Validar fechas
  const fechaIn = new Date(checkin);
  const fechaOut = new Date(checkout);
  if (fechaOut <= fechaIn) {
    mostrarError('⚠ La fecha de Check-out debe ser posterior a la fecha de Check-in.');
    document.getElementById('checkout').classList.add('error');
    return;
  }
  
  // Generar PDF directamente sin delay ni loading prolongado
  try {
    generarPDFNativo();
    mostrarExito('✓ ¡Cotización generada exitosamente! El archivo PDF se ha descargado.');
  } catch (error) {
    console.error('Error al generar PDF:', error);
    mostrarAdvertencia('⚠ No se pudo generar el PDF. Intente con Chrome o Firefox, o contacte a soporte técnico.');
  }
}

function generarPDFNativo() {
  // Verificar que jsPDF esté cargado
  if (typeof window.jspdf === 'undefined') {
    throw new Error('jsPDF no está cargado');
  }
  
  const { jsPDF } = window.jspdf;
  
  // Cargar logo y generar PDF
  cargarLogoYGenerarPDF(jsPDF);
}

function cargarLogoYGenerarPDF(jsPDFClass) {
  const pdf = new jsPDFClass({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait'
  });
  
  // Intento principal: fetch del archivo logo (funciona si se sirve por HTTP/S)
  fetch('logo.jpeg')
    .then(response => {
      if (!response.ok) throw new Error('Respuesta no OK: ' + response.status);
      return response.blob();
    })
    .then(blob => {
      const reader = new FileReader();
      reader.onload = function() {
        const imgData = reader.result; // DataURL
        completarPDF(pdf, imgData);
      };
      reader.readAsDataURL(blob);
    })
    .catch(fetchErr => {
      console.warn('fetch("logo.jpeg") falló, intento fallback con imagen DOM. Error:', fetchErr);

      // Fallback: usar la imagen ya presente en el DOM (header .logo o #pdfLogo)
      const domImg = document.getElementById('pdfLogo') || document.querySelector('img.logo');
      if (domImg) {
        const tryConvertFromImg = () => {
          try {
            const canvas = document.createElement('canvas');
            const w = domImg.naturalWidth || domImg.width || 100;
            const h = domImg.naturalHeight || domImg.height || 100;
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(domImg, 0, 0, w, h);
            const dataUrl = canvas.toDataURL('image/jpeg');
            completarPDF(pdf, dataUrl);
            return true;
          } catch (e) {
            console.warn('Conversión canvas fallback falló:', e);
            return false;
          }
        };

        if (domImg.complete && domImg.naturalWidth) {
          // Imagen ya cargada
          if (!tryConvertFromImg()) completarPDF(pdf, null);
        } else {
          // Esperar a que se cargue
          domImg.addEventListener('load', function onLoad() {
            domImg.removeEventListener('load', onLoad);
            if (!tryConvertFromImg()) completarPDF(pdf, null);
          });
          domImg.addEventListener('error', function onErr() {
            domImg.removeEventListener('error', onErr);
            console.warn('La imagen DOM no pudo cargarse. Generando PDF sin logo.');
            completarPDF(pdf, null);
          });
        }
      } else {
        console.warn('No se encontró elemento DOM para logo. Generando PDF sin logo.');
        completarPDF(pdf, null);
      }
    });
}

function completarPDF(pdf, logoImageData) {
  
  // Recopilar datos
  const agencia = document.getElementById('agencia').value.trim();
  const contacto = document.getElementById('contacto').value.trim();
  const email = document.getElementById('email').value.trim();
  const referencia = document.getElementById('referencia').value.trim() || 'N/A';
  const checkin = document.getElementById('checkin').value;
  const checkout = document.getElementById('checkout').value;
  const noches = parseInt(document.getElementById('noches').value) || 1;
  const tipoTarifa = document.getElementById('tipoTarifa').value;
  
  const personasAdicionales = parseInt(document.getElementById('personasAdicionales').value) || 0;
  const desayunosAdicionales = parseInt(document.getElementById('desayunosAdicionales').value) || 0;
  const boxLunch = parseInt(document.getElementById('boxLunch').value) || 0;
  
  // Calcular totales
  let subtotalHabitaciones = 0;
  const habitacionesSeleccionadas = [];
  
  currentTarifas.forEach(habitacion => {
    const cantidad = cantidadesHabitaciones[habitacion.tipo] || 0;
    if (cantidad > 0) {
      const subtotal = habitacion.precio * cantidad * noches;
      subtotalHabitaciones += subtotal;
      habitacionesSeleccionadas.push({
        tipo: habitacion.tipo,
        cantidad: cantidad,
        capacidad: habitacion.capacidad,
        precio: habitacion.precio,
        noches: noches,
        subtotal: subtotal
      });
    }
  });
  
  const subtotalExtras = 
    (personasAdicionales * hotelData.extras.personaAdicional) +
    (desayunosAdicionales * hotelData.extras.desayunoAdicional) +
    (boxLunch * hotelData.extras.boxLunch);
  
  let total = subtotalHabitaciones + subtotalExtras;
  let impuestos = 0;
  
  if (tipoTarifa === 'confidencial') {
    impuestos = total * 0.20;
    total += impuestos;
  }
  
  const totalHabitaciones = Object.values(cantidadesHabitaciones).reduce((sum, cant) => sum + cant, 0);
  const tipoReserva = totalHabitaciones <= 4 ? 'FITS' : 'GRUPOS';
  
  // Configurar colores
  const colorPrimary = [139, 69, 19];
  const colorGold = [212, 175, 55];
  const colorGray = [120, 120, 120];
  
  let yPos = 20;
  
  // ENCABEZADO
    pdf.setFillColor(...colorPrimary);
    pdf.rect(0, 0, 210, 35, 'F');
    pdf.setFillColor(...colorGold);
    pdf.rect(0, 35, 210, 1, 'F');
  
    // Agregar logo si está disponible
      console.log('completarPDF: logoImageData present?', !!logoImageData);
      if (logoImageData) {
      try {
        pdf.addImage(logoImageData, 'JPEG', 15, 8, 18, 18);
      } catch (e) {
        console.log('Error al agregar logo al PDF:', e);
      }
    }
  
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(18);
    pdf.setFont(undefined, 'bold');
    pdf.text('INTITERRA APART HOTEL', 105, 18, { align: 'center' });
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'normal');
    pdf.setTextColor(...colorGold);
    pdf.text('Valle Sagrado • Cusco, Perú', 105, 26, { align: 'center' });
  
    yPos = 45;
  
    // TÍTULO
  pdf.setFillColor(...colorGold);
  pdf.rect(10, yPos, 190, 12, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(14);
  pdf.setFont(undefined, 'bold');
  pdf.text('COTIZACIÓN DE SERVICIO', 105, yPos + 8, { align: 'center' });
  
  yPos += 20;
  
  // INFORMACIÓN DE RESERVA
  pdf.setFillColor(245, 245, 245);
  pdf.rect(10, yPos, 190, 35, 'F');
  pdf.setDrawColor(200, 200, 200);
  pdf.rect(10, yPos, 190, 35, 'S');
  
  pdf.setFillColor(...colorPrimary);
  pdf.rect(10, yPos, 190, 8, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.setFont(undefined, 'bold');
  pdf.text('INFORMACIÓN DE LA RESERVA', 15, yPos + 5.5);
  
  yPos += 12;
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(9);
  
  pdf.setFont(undefined, 'bold');
  pdf.text('Agencia:', 15, yPos);
  pdf.setFont(undefined, 'normal');
  pdf.text(agencia, 40, yPos);
  pdf.setFont(undefined, 'bold');
  pdf.text('Check-in:', 110, yPos);
  pdf.setFont(undefined, 'normal');
  pdf.text(checkin, 135, yPos);
  
  yPos += 6;
  pdf.setFont(undefined, 'bold');
  pdf.text('Contacto:', 15, yPos);
  pdf.setFont(undefined, 'normal');
  pdf.text(contacto, 40, yPos);
  pdf.setFont(undefined, 'bold');
  pdf.text('Check-out:', 110, yPos);
  pdf.setFont(undefined, 'normal');
  pdf.text(checkout, 135, yPos);
  
  yPos += 6;
  pdf.setFont(undefined, 'bold');
  pdf.text('Email:', 15, yPos);
  pdf.setFont(undefined, 'normal');
  pdf.text(email, 40, yPos);
  pdf.setFont(undefined, 'bold');
  pdf.text('Noches:', 110, yPos);
  pdf.setFont(undefined, 'normal');
  pdf.text(noches.toString(), 135, yPos);
  
  yPos += 6;
  pdf.setFont(undefined, 'bold');
  pdf.text('Referencia:', 15, yPos);
  pdf.setFont(undefined, 'normal');
  pdf.text(referencia, 40, yPos);
  
  yPos += 12;
  
  // TABLA DE HABITACIONES
  if (habitacionesSeleccionadas.length > 0) {
    const tableData = habitacionesSeleccionadas.map(hab => [
      hab.tipo,
      hab.cantidad.toString(),
      hab.capacidad.toString(),
      `$${hab.precio.toFixed(2)}`,
      hab.noches.toString(),
      `$${hab.subtotal.toFixed(2)}`
    ]);
    
    pdf.autoTable({
      startY: yPos,
      head: [['Tipo Habitación', 'Cant.', 'Cap.', 'Tarifa/Noche', 'Noches', 'Subtotal']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: colorPrimary,
        textColor: [255, 255, 255],
        fontSize: 9,
        fontStyle: 'bold',
        halign: 'center'
      },
      bodyStyles: {
        fontSize: 9,
        textColor: [0, 0, 0]
      },
      columnStyles: {
        0: { cellWidth: 60, halign: 'left' },
        1: { cellWidth: 20, halign: 'center' },
        2: { cellWidth: 20, halign: 'center' },
        3: { cellWidth: 30, halign: 'right' },
        4: { cellWidth: 20, halign: 'center' },
        5: { cellWidth: 30, halign: 'right', fontStyle: 'bold', textColor: colorPrimary }
      },
      alternateRowStyles: {
        fillColor: [249, 249, 249]
      },
      margin: { left: 10, right: 10 }
    });
    
    yPos = pdf.lastAutoTable.finalY + 10;
  }
  
  // SERVICIOS ADICIONALES
  if (personasAdicionales > 0 || desayunosAdicionales > 0 || boxLunch > 0) {
    const extrasData = [];
    if (personasAdicionales > 0) {
      extrasData.push([
        'Personas Adicionales',
        personasAdicionales.toString(),
        '-',
        `$${hotelData.extras.personaAdicional.toFixed(2)}`,
        '-',
        `$${(personasAdicionales * hotelData.extras.personaAdicional).toFixed(2)}`
      ]);
    }
    if (desayunosAdicionales > 0) {
      extrasData.push([
        'Desayunos Adicionales',
        desayunosAdicionales.toString(),
        '-',
        `$${hotelData.extras.desayunoAdicional.toFixed(2)}`,
        '-',
        `$${(desayunosAdicionales * hotelData.extras.desayunoAdicional).toFixed(2)}`
      ]);
    }
    if (boxLunch > 0) {
      extrasData.push([
        'Box Lunch',
        boxLunch.toString(),
        '-',
        `$${hotelData.extras.boxLunch.toFixed(2)}`,
        '-',
        `$${(boxLunch * hotelData.extras.boxLunch).toFixed(2)}`
      ]);
    }
    
    pdf.autoTable({
      startY: yPos,
      head: [['Servicio Adicional', 'Cant.', 'Cap.', 'Precio Unit.', 'Noches', 'Subtotal']],
      body: extrasData,
      theme: 'grid',
      headStyles: {
        fillColor: colorPrimary,
        textColor: [255, 255, 255],
        fontSize: 9,
        fontStyle: 'bold',
        halign: 'center'
      },
      bodyStyles: {
        fontSize: 9,
        textColor: [0, 0, 0]
      },
      columnStyles: {
        0: { cellWidth: 60, halign: 'left' },
        1: { cellWidth: 20, halign: 'center' },
        2: { cellWidth: 20, halign: 'center' },
        3: { cellWidth: 30, halign: 'right' },
        4: { cellWidth: 20, halign: 'center' },
        5: { cellWidth: 30, halign: 'right', fontStyle: 'bold', textColor: colorPrimary }
      },
      alternateRowStyles: {
        fillColor: [249, 249, 249]
      },
      margin: { left: 10, right: 10 }
    });
    
    yPos = pdf.lastAutoTable.finalY + 10;
  }
  
  // RESUMEN DE TOTALES
  const boxX = 120;
  const boxY = yPos;
  const boxWidth = 80;
  
  pdf.setFillColor(245, 245, 245);
  pdf.rect(boxX, boxY, boxWidth, impuestos > 0 ? 45 : 35, 'F');
  pdf.setDrawColor(...colorGold);
  pdf.setLineWidth(0.5);
  pdf.rect(boxX, boxY, boxWidth, impuestos > 0 ? 45 : 35, 'S');
  
  let totalY = boxY + 8;
  pdf.setFontSize(9);
  pdf.setFont(undefined, 'bold');
  pdf.setTextColor(0, 0, 0);
  pdf.text('Subtotal Alojamiento:', boxX + 3, totalY);
  pdf.setTextColor(...colorPrimary);
  pdf.text(`$${subtotalHabitaciones.toFixed(2)}`, boxX + boxWidth - 3, totalY, { align: 'right' });
  
  totalY += 7;
  pdf.setTextColor(0, 0, 0);
  pdf.text('Subtotal Adicionales:', boxX + 3, totalY);
  pdf.setTextColor(...colorPrimary);
  pdf.text(`$${subtotalExtras.toFixed(2)}`, boxX + boxWidth - 3, totalY, { align: 'right' });
  
  if (impuestos > 0) {
    totalY += 7;
    pdf.setTextColor(0, 0, 0);
    pdf.text('IGV + Servicios (20%):', boxX + 3, totalY);
    pdf.setTextColor(...colorPrimary);
    pdf.text(`$${impuestos.toFixed(2)}`, boxX + boxWidth - 3, totalY, { align: 'right' });
  }
  
  totalY += 7;
  pdf.setFillColor(...colorPrimary);
  pdf.rect(boxX, totalY - 5, boxWidth, 12, 'F');
  pdf.setFontSize(11);
  pdf.setTextColor(255, 255, 255);
  pdf.text('TOTAL NETO:', boxX + 3, totalY + 2);
  pdf.setFontSize(13);
  pdf.text(`USD $${total.toFixed(2)}`, boxX + boxWidth - 3, totalY + 2, { align: 'right' });
  
  yPos = boxY + (impuestos > 0 ? 50 : 40);
  
  // SERVICIOS INCLUIDOS
  pdf.setFillColor(...colorPrimary);
  pdf.rect(10, yPos, 190, 8, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.setFont(undefined, 'bold');
  pdf.text('SERVICIOS INCLUIDOS', 15, yPos + 5.5);
  
  yPos += 10;
  pdf.setFillColor(245, 245, 245);
  pdf.rect(10, yPos, 190, 30, 'F');
  pdf.setDrawColor(200, 200, 200);
  pdf.rect(10, yPos, 190, 30, 'S');
  
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(8);
  pdf.setFont(undefined, 'normal');
  
  const servicios = [
    '✓ Desayuno americano (07:00-09:00 am)',
    '✓ WiFi ilimitado de alta velocidad',
    '✓ Acceso a áreas comunes y jardines',
    '✓ Estacionamiento (sujeto a disponibilidad)',
    '✓ Guardianía de equipaje',
    '✓ Atención 24/7'
  ];
  
  let servY = yPos + 6;
  const col1X = 15;
  const col2X = 110;
  
  for (let i = 0; i < servicios.length; i++) {
    const x = i < 3 ? col1X : col2X;
    const y = servY + (i % 3) * 6;
    pdf.text(servicios[i], x, y);
  }
  
  yPos += 35;
  
  // TÉRMINOS Y CONDICIONES
  pdf.setFillColor(...colorPrimary);
  pdf.rect(10, yPos, 190, 8, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.setFont(undefined, 'bold');
  pdf.text('TÉRMINOS Y CONDICIONES', 15, yPos + 5.5);
  
  yPos += 10;
  pdf.setFillColor(245, 245, 245);
  pdf.rect(10, yPos, 190, 18, 'F');
  pdf.setDrawColor(200, 200, 200);
  pdf.rect(10, yPos, 190, 18, 'S');
  
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(8);
  pdf.setFont(undefined, 'bold');
  pdf.text('VALIDEZ:', 15, yPos + 5);
  pdf.setFont(undefined, 'normal');
  pdf.text('7 días desde esta fecha', 35, yPos + 5);
  
  pdf.setFont(undefined, 'bold');
  pdf.text('DEPÓSITO:', 15, yPos + 10);
  pdf.setFont(undefined, 'normal');
  pdf.text('30% al confirmar', 35, yPos + 10);
  
  pdf.setFont(undefined, 'bold');
  pdf.text('PAGO FINAL:', 15, yPos + 15);
  pdf.setFont(undefined, 'normal');
  pdf.text('5 días antes de llegada', 35, yPos + 15);
  
  yPos += 23;
  
  // POLÍTICA DE CANCELACIÓN
  pdf.setFillColor(...colorPrimary);
  pdf.rect(10, yPos, 190, 8, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.setFont(undefined, 'bold');
  pdf.text('POLÍTICA DE CANCELACIÓN', 15, yPos + 5.5);
  
  yPos += 10;
  pdf.setFillColor(245, 245, 245);
  pdf.rect(10, yPos, 190, 22, 'F');
  pdf.setDrawColor(200, 200, 200);
  pdf.rect(10, yPos, 190, 22, 'S');
  
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(8);
  
  if (tipoReserva === 'FITS') {
    pdf.setFont(undefined, 'bold');
    pdf.text('FITS (1-4 habitaciones):', 15, yPos + 5);
    pdf.setFont(undefined, 'normal');
    pdf.text('• Más de 20 días antes: Sin penalidad', 20, yPos + 10);
    pdf.text('• 19-16 días antes: 50% de penalidad', 20, yPos + 14);
    pdf.text('• Menos de 15 días: 100% de penalidad', 20, yPos + 18);
  } else {
    pdf.setFont(undefined, 'bold');
    pdf.text('GRUPOS (5+ habitaciones):', 15, yPos + 5);
    pdf.setFont(undefined, 'normal');
    pdf.text('• Más de 45 días antes: Sin penalidad', 20, yPos + 10);
    pdf.text('• 44-30 días antes: 50% de penalidad', 20, yPos + 14);
    pdf.text('• Menos de 29 días: 100% de penalidad', 20, yPos + 18);
  }
  
  yPos += 27;
  
  // PIE DE PÁGINA
  if (yPos > 240) {
    pdf.addPage();
    yPos = 20;
  }
  
  const footerY = 267;
  pdf.setFillColor(...colorPrimary);
  pdf.rect(0, footerY, 210, 30, 'F');
  pdf.setDrawColor(...colorGold);
  pdf.setLineWidth(0.5);
  pdf.line(10, footerY + 2, 200, footerY + 2);
  
  pdf.setTextColor(...colorGold);
  pdf.setFontSize(9);
  pdf.setFont(undefined, 'bold');
  pdf.text('FORMAS DE PAGO', 105, footerY + 8, { align: 'center' });
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(8);
  pdf.text('DENCUS INVERSIONES EIRL', 105, footerY + 13, { align: 'center' });
  
  pdf.setFontSize(7.5);
  pdf.text('BCP USD: 285-2410873-1-48  |  BCP SOLES: 194-8970734-0-72', 105, footerY + 17, { align: 'center' });
  
  pdf.setFont(undefined, 'bold');
  pdf.setFontSize(9);
  pdf.text('INTITERRA APART HOTEL', 105, footerY + 22, { align: 'center' });
  
  pdf.setTextColor(...colorGold);
  pdf.setFont(undefined, 'normal');
  pdf.setFontSize(7.5);
  pdf.text('Yanahuara, Valle Sagrado - Cusco, Perú', 105, footerY + 26, { align: 'center' });
  pdf.text('reservas@intiterra.com  |  WhatsApp: +51 960 714 440', 105, footerY + 29.5, { align: 'center' });
  
  // Guardar PDF
  const fecha = new Date().toISOString().split('T')[0];
  const nombreArchivo = `COT-${agencia.replace(/\s+/g, '-').substring(0, 20)}-${fecha}.pdf`;
  pdf.save(nombreArchivo);
}

// Función deprecada - ya no se usa
function crearContenidoPDF_OLD() {
  const agencia = document.getElementById('agencia').value;
  const contacto = document.getElementById('contacto').value;
  const email = document.getElementById('email').value;
  const referencia = document.getElementById('referencia').value || 'N/A';
  const checkin = document.getElementById('checkin').value;
  const checkout = document.getElementById('checkout').value;
  const noches = parseInt(document.getElementById('noches').value) || 1;
  const tipoTarifa = document.getElementById('tipoTarifa').value;
  
  const personasAdicionales = parseInt(document.getElementById('personasAdicionales').value) || 0;
  const desayunosAdicionales = parseInt(document.getElementById('desayunosAdicionales').value) || 0;
  const boxLunch = parseInt(document.getElementById('boxLunch').value) || 0;
  
  // Calcular totales
  let subtotalHabitaciones = 0;
  currentTarifas.forEach(habitacion => {
    const cantidad = cantidadesHabitaciones[habitacion.tipo] || 0;
    subtotalHabitaciones += habitacion.precio * cantidad * noches;
  });
  
  const subtotalExtras = 
    (personasAdicionales * hotelData.extras.personaAdicional) +
    (desayunosAdicionales * hotelData.extras.desayunoAdicional) +
    (boxLunch * hotelData.extras.boxLunch);
  
  let total = subtotalHabitaciones + subtotalExtras;
  let impuestos = 0;
  
  if (tipoTarifa === 'confidencial') {
    impuestos = total * 0.20;
    total += impuestos;
  }
  
  const div = document.createElement('div');
  div.style.cssText = `
    width: 210mm;
    background: white;
    font-family: Arial, Helvetica, sans-serif;
    color: #2A2936;
    position: absolute;
    left: -9999px;
    top: 0;
    padding: 0;
    margin: 0;
  `;
  
  let habitacionesHTML = '';
  let contadorFilas = 0;
  currentTarifas.forEach(habitacion => {
    const cantidad = cantidadesHabitaciones[habitacion.tipo] || 0;
    if (cantidad > 0) {
      const subtotal = habitacion.precio * cantidad * noches;
      const bgColor = contadorFilas % 2 === 0 ? '#FFFFFF' : '#F9F9F9';
      contadorFilas++;
      habitacionesHTML += `
        <tr style="background: ${bgColor};">
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; font-weight: 600; font-size: 9.5pt; color: #2A2936;">${habitacion.tipo}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: center; font-size: 9.5pt; color: #2A2936;">${cantidad}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: center; font-size: 9.5pt; color: #2A2936;">${habitacion.capacidad}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: right; font-size: 9.5pt; color: #2A2936;">USD $${habitacion.precio.toFixed(2)}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: center; font-size: 9.5pt; color: #2A2936;">${noches}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: right; font-weight: 700; color: #8B4513; font-size: 9.5pt;">USD $${subtotal.toFixed(2)}</td>
        </tr>
      `;
    }
  });
  
  let extrasHTML = '';
  if (personasAdicionales > 0 || desayunosAdicionales > 0 || boxLunch > 0) {
    extrasHTML = '<div style="margin-top: 20px;">';
    extrasHTML += '<div style="background: #8B4513; color: white; padding: 8px 12px; font-weight: 700; font-size: 11px; text-transform: uppercase;">SERVICIOS ADICIONALES</div>';
    extrasHTML += '<table style="width: 100%; border-collapse: collapse; margin-top: 5px;">';
    
    let contadorExtras = 0;
    
    if (personasAdicionales > 0) {
      const subtotal = personasAdicionales * hotelData.extras.personaAdicional;
      const bgColor = contadorExtras % 2 === 0 ? '#FFFFFF' : '#F9F9F9';
      contadorExtras++;
      extrasHTML += `
        <tr style="background: ${bgColor};">
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; font-weight: 600; font-size: 9.5pt; color: #2A2936;">Personas Adicionales</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: center; font-size: 9.5pt; color: #2A2936;">${personasAdicionales}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: center; font-size: 9.5pt; color: #2A2936;">-</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: right; font-size: 9.5pt; color: #2A2936;">USD $${hotelData.extras.personaAdicional.toFixed(2)}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: center; font-size: 9.5pt; color: #2A2936;">-</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: right; font-weight: 700; color: #8B4513; font-size: 9.5pt;">USD $${subtotal.toFixed(2)}</td>
        </tr>
      `;
    }
    
    if (desayunosAdicionales > 0) {
      const subtotal = desayunosAdicionales * hotelData.extras.desayunoAdicional;
      const bgColor = contadorExtras % 2 === 0 ? '#FFFFFF' : '#F9F9F9';
      contadorExtras++;
      extrasHTML += `
        <tr style="background: ${bgColor};">
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; font-weight: 600; font-size: 9.5pt; color: #2A2936;">Desayunos Adicionales</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: center; font-size: 9.5pt; color: #2A2936;">${desayunosAdicionales}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: center; font-size: 9.5pt; color: #2A2936;">-</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: right; font-size: 9.5pt; color: #2A2936;">USD $${hotelData.extras.desayunoAdicional.toFixed(2)}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: center; font-size: 9.5pt; color: #2A2936;">-</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: right; font-weight: 700; color: #8B4513; font-size: 9.5pt;">USD $${subtotal.toFixed(2)}</td>
        </tr>
      `;
    }
    
    if (boxLunch > 0) {
      const subtotal = boxLunch * hotelData.extras.boxLunch;
      const bgColor = contadorExtras % 2 === 0 ? '#FFFFFF' : '#F9F9F9';
      contadorExtras++;
      extrasHTML += `
        <tr style="background: ${bgColor};">
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; font-weight: 600; font-size: 9.5pt; color: #2A2936;">Box Lunch</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: center; font-size: 9.5pt; color: #2A2936;">${boxLunch}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: center; font-size: 9.5pt; color: #2A2936;">-</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: right; font-size: 9.5pt; color: #2A2936;">USD $${hotelData.extras.boxLunch.toFixed(2)}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: center; font-size: 9.5pt; color: #2A2936;">-</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E0E0E0; text-align: right; font-weight: 700; color: #8B4513; font-size: 9.5pt;">USD $${subtotal.toFixed(2)}</td>
        </tr>
      `;
    }
    
    extrasHTML += '</table></div>';
  }
  
  const totalHabitaciones = Object.values(cantidadesHabitaciones).reduce((sum, cant) => sum + cant, 0);
  const tipoReserva = totalHabitaciones <= 4 ? 'FITS' : 'GRUPOS';
  
  let politicaHTML = '';
  if (tipoReserva === 'FITS') {
    politicaHTML = `
      <div style="font-weight: 700; margin-bottom: 8px;">FITS (1-4 habitaciones):</div>
      <div style="margin-left: 15px; line-height: 1.8;">
        • Más de 20 días antes: Sin penalidad<br>
        • 19-16 días antes: 50% de penalidad<br>
        • Menos de 15 días: 100% de penalidad
      </div>
    `;
  } else {
    politicaHTML = `
      <div style="font-weight: 700; margin-bottom: 8px;">GRUPOS (5+ habitaciones):</div>
      <div style="margin-left: 15px; line-height: 1.8;">
        • Más de 45 días antes: Sin penalidad<br>
        • 44-30 días antes: 50% de penalidad<br>
        • Menos de 29 días: 100% de penalidad
      </div>
    `;
  }
  
  // Intentar cargar logo
  const logoHTML = `<img src="logo.jpeg" style="width: 70px; height: 50px; object-fit: contain; background: #E5E5E5; border-radius: 4px; padding: 5px;" onerror="this.style.background='#CCCCCC';this.style.padding='15px';this.alt='LOGO';" />`;
  
  div.innerHTML = `
    <div style="padding: 15mm; box-sizing: border-box;">
      <!-- ENCABEZADO -->
      <div style="background: #8B4513; padding: 20px; position: relative; margin: -15mm -15mm 20px -15mm;">
        <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 2px; background: #D4AF37;"></div>
        <div style="display: flex; align-items: center; justify-content: space-between;">
          ${logoHTML}
          <div style="text-align: right; color: white;">
            <div style="font-size: 16pt; font-weight: 700; letter-spacing: 2px; margin-bottom: 4px;">INTITERRA APART HOTEL</div>
            <div style="font-size: 10pt; color: #D4AF37;">Valle Sagrado • Cusco, Perú</div>
          </div>
        </div>
      </div>
      
      <!-- TÍTULO -->
      <div style="background: #D4AF37; color: white; text-align: center; padding: 12px; font-size: 16pt; font-weight: 700; margin-bottom: 20px; letter-spacing: 1px;">
        COTIZACION DE SERVICIO
      </div>
      
      <!-- DATOS PRINCIPALES -->
      <div style="background: #F8F8F8; border: 1px solid #E0E0E0; border-radius: 6px; padding: 15px; margin-bottom: 20px;">
        <div style="background: #8B4513; color: white; padding: 8px; font-weight: 700; font-size: 11pt; margin: -15px -15px 12px -15px;">INFORMACIÓN DE LA RESERVA</div>
        <table style="width: 100%; font-size: 9pt;">
          <tr>
            <td style="padding: 5px;"><strong>Agencia:</strong></td>
            <td style="padding: 5px;">${agencia}</td>
            <td style="padding: 5px;"><strong>Check-in:</strong></td>
            <td style="padding: 5px;">${checkin}</td>
          </tr>
          <tr>
            <td style="padding: 5px;"><strong>Contacto:</strong></td>
            <td style="padding: 5px;">${contacto}</td>
            <td style="padding: 5px;"><strong>Check-out:</strong></td>
            <td style="padding: 5px;">${checkout}</td>
          </tr>
          <tr>
            <td style="padding: 5px;"><strong>Email:</strong></td>
            <td style="padding: 5px;">${email}</td>
            <td style="padding: 5px;"><strong>Noches:</strong></td>
            <td style="padding: 5px;">${noches}</td>
          </tr>
          <tr>
            <td style="padding: 5px;"><strong>Referencia:</strong></td>
            <td style="padding: 5px;">${referencia}</td>
            <td style="padding: 5px;"><strong>Pax:</strong></td>
            <td style="padding: 5px;">${totalHabitaciones * 2}</td>
          </tr>
        </table>
      </div>
      
      <!-- TABLA HABITACIONES -->
      <div style="margin-bottom: 20px;">
        <div style="background: #8B4513; color: white; padding: 8px 12px; font-weight: 700; font-size: 11px; text-transform: uppercase;">DETALLE DE HABITACIONES</div>
        <table style="width: 100%; border-collapse: collapse; border: 1px solid #E0E0E0;">
          <thead>
            <tr style="background: #8B4513; color: white;">
              <th style="padding: 10px 8px; text-align: left; font-size: 10pt;">Tipo Habitación</th>
              <th style="padding: 10px 8px; text-align: center; font-size: 10pt;">Cant.</th>
              <th style="padding: 10px 8px; text-align: center; font-size: 10pt;">Cap.</th>
              <th style="padding: 10px 8px; text-align: right; font-size: 10pt;">Tarifa/N</th>
              <th style="padding: 10px 8px; text-align: center; font-size: 10pt;">Noches</th>
              <th style="padding: 10px 8px; text-align: right; font-size: 10pt;">Subtotal</th>
            </tr>
          </thead>
          <tbody style="background: white;">
            ${habitacionesHTML}
          </tbody>
        </table>
      </div>
      
      ${extrasHTML}
      
      <!-- RESUMEN TOTALES -->
      <div style="margin: 30px 0 20px auto; width: 350px;">
        <div style="background: #F8F8F8; border: 2px solid #D4AF37; border-radius: 6px; padding: 15px;">
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E0E0E0; font-size: 10pt;">
            <span style="font-weight: 600;">Subtotal Alojamiento:</span>
            <span style="font-weight: 700; color: #8B4513;">USD $${subtotalHabitaciones.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E0E0E0; font-size: 10pt;">
            <span style="font-weight: 600;">Subtotal Adicionales:</span>
            <span style="font-weight: 700; color: #8B4513;">USD $${subtotalExtras.toFixed(2)}</span>
          </div>
          ${impuestos > 0 ? `
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E0E0E0; font-size: 10pt;">
            <span style="font-weight: 600;">Impuestos 20% (IGV 10% + Servicios 10%):</span>
            <span style="font-weight: 700; color: #8B4513;">USD $${impuestos.toFixed(2)}</span>
          </div>
          ` : ''}
          <div style="background: #8B4513; color: white; margin: 12px -15px -15px -15px; padding: 15px; display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 14pt; font-weight: 700; text-transform: uppercase;">TOTAL NETO:</span>
            <span style="font-size: 16pt; font-weight: 700;">USD $${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
      
      <!-- SERVICIOS INCLUIDOS -->
      <div style="margin-top: 25px; page-break-inside: avoid;">
        <div style="background: #8B4513; color: white; padding: 8px 12px; font-weight: 700; font-size: 10pt;">SERVICIOS INCLUIDOS</div>
        <div style="background: #F8F8F8; border: 1px solid #E0E0E0; padding: 15px; font-size: 9pt; line-height: 2;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
            <div>✓ Desayuno americano (07:00-09:00 am)</div>
            <div>✓ Estacionamiento (sujeto a disponibilidad)</div>
            <div>✓ WiFi ilimitado de alta velocidad</div>
            <div>✓ Guardanía de equipaje</div>
            <div>✓ Acceso a áreas comunes</div>
            <div>✓ Atención 24/7</div>
          </div>
        </div>
      </div>
      
      <!-- TÉRMINOS Y CONDICIONES -->
      <div style="margin-top: 20px; page-break-inside: avoid;">
        <div style="background: #8B4513; color: white; padding: 8px 12px; font-weight: 700; font-size: 10pt;">TÉRMINOS Y CONDICIONES</div>
        <div style="background: #F8F8F8; border: 1px solid #E0E0E0; padding: 15px; font-size: 8.5pt; line-height: 1.8;">
          <div><strong>VALIDEZ:</strong> 7 días desde esta fecha</div>
          <div><strong>DEPÓSITO:</strong> 30% al confirmar</div>
          <div><strong>PAGO FINAL:</strong> 5 días antes de llegada</div>
        </div>
      </div>
      
      <!-- POLÍTICA DE CANCELACIÓN -->
      <div style="margin-top: 20px; page-break-inside: avoid;">
        <div style="background: #8B4513; color: white; padding: 8px 12px; font-weight: 700; font-size: 10pt;">POLÍTICA DE CANCELACIÓN</div>
        <div style="background: #F8F8F8; border: 1px solid #E0E0E0; padding: 15px; font-size: 8pt; line-height: 1.6;">
          ${politicaHTML}
        </div>
      </div>
      
      <!-- PIE DE PAGINA -->
      <div style="margin-top: 30px; background: #8B4513; padding: 20px; margin-left: -15mm; margin-right: -15mm; margin-bottom: -15mm; color: white; text-align: center;">
        <div style="border-top: 2px solid #D4AF37; padding-top: 15px;">
          <div style="font-size: 10pt; font-weight: 700; color: #D4AF37; margin-bottom: 10px; letter-spacing: 1px;">FORMAS DE PAGO</div>
          <div style="font-size: 9pt; margin-bottom: 8px; font-weight: 600;">DENCUS INVERSIONES EIRL</div>
          <div style="font-size: 9pt; margin-bottom: 12px; line-height: 1.6;">
            <div>BCP USD: 285-2410873-1-48</div>
            <div>BCP SOLES: 194-8970734-0-72</div>
          </div>
          <div style="border-top: 1px solid rgba(255,255,255,0.3); padding-top: 12px; font-size: 10pt; font-weight: 700; letter-spacing: 1px;">INTITERRA APART HOTEL</div>
          <div style="font-size: 8.5pt; color: #D4AF37; margin-top: 6px; line-height: 1.5;">Yanahuara, Valle Sagrado - Cusco, Peru</div>
          <div style="font-size: 8.5pt; color: #D4AF37; margin-top: 4px; line-height: 1.5;">
            <div>reservas@intiterra.com</div>
            <div>WhatsApp: +51 960 714 440</div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  return div;
  
}



// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}