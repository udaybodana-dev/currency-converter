const fromSelect = document.getElementById('from-code')
const toSelect = document.getElementById('to-code')
const amountInput = document.getElementById('amount-input')
const rateInfo = document.getElementById('rate-info')
const grandTotal = document.getElementById('grand-total')
const convertBtn = document.getElementById('convert-btn')
const swapBtn = document.getElementById('swap-btn')
const historyBox = document.getElementById('history-box')
const clearHisBtn = document.getElementById('clear-his')

const API_KEY = 'fc1fef96'
const API_URL = 'https://api.exchangerate-api.com/v4/latest/'

const currencies = [
  'USD',
  'INR',
  'EUR',
  'GBP',
  'CAD',
  'AUD',
  'JPY',
  'AED',
  'SGD',
  'NZD'
]

let history = JSON.parse(localStorage.getItem('forex_history')) || []

function setupDropdowns () {
  currencies.forEach(code => {
    const opt1 = document.createElement('option')
    opt1.value = code
    opt1.textContent = code
    if (code === 'USD') opt1.selected = true
    fromSelect.appendChild(opt1)

    const opt2 = document.createElement('option')
    opt2.value = code
    opt2.textContent = code
    if (code === 'INR') opt2.selected = true
    toSelect.appendChild(opt2)
  })
}

async function convert () {
  const val = amountInput.value
  const from = fromSelect.value
  const to = toSelect.value

  if (val <= 0 || isNaN(val)) {
    alert('Enter valid amount')
    return
  }

  rateInfo.innerText = 'Syncing rates...'
  grandTotal.innerText = '...'

  try {
    const res = await fetch(`${API_URL}${from}`)
    const data = await res.json()

    const rate = data.rates[to]
    const result = (val * rate).toFixed(2)

    rateInfo.innerText = `1 ${from} = ${rate.toFixed(4)} ${to}`
    grandTotal.innerText = `${val} ${from} = ${result} ${to}`

    updateHistory(val, from, to, result)
  } catch (err) {
    rateInfo.innerText = 'Error connecting to server'
    grandTotal.innerText = 'Try again'
  }
}

function updateHistory (amt, f, t, res) {
  const log = {
    id: Date.now(),
    txt: `${amt} ${f} ➔ ${res} ${t}`,
    time: new Date().toLocaleTimeString()
  }

  history.unshift(log)
  if (history.length > 5) history.pop()

  localStorage.setItem('forex_history', JSON.stringify(history))
  renderHistory()
}

function renderHistory () {
  historyBox.innerHTML = ''

  if (history.length === 0) {
    historyBox.innerHTML = `<li class="empty-msg">No history yet</li>`
    return
  }

  history.forEach(item => {
    const li = document.createElement('li')
    li.className = 'history-item'
    li.innerHTML = `
            <span>${item.txt}</span>
            <small class="time-stamp">${item.time}</small>
        `
    historyBox.appendChild(li)
  })
}

function swap () {
  const temp = fromSelect.value
  fromSelect.value = toSelect.value
  toSelect.value = temp
  convert()
}

convertBtn.onclick = convert
swapBtn.onclick = swap

clearHisBtn.onclick = () => {
  history = []
  localStorage.removeItem('forex_history')
  renderHistory()
}

amountInput.onkeypress = e => {
  if (e.key === 'Enter') convert()
}

document.addEventListener('DOMContentLoaded', () => {
  setupDropdowns()
  renderHistory()
  convert()
})