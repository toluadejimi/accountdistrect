@php
    $brandClass = $class ?? '';
    $onDark = !empty($onDark);
    $alt = config('app.name');
@endphp
<span class="brand-logo {{ $onDark ? 'brand-logo--on-dark' : '' }} {{ $brandClass }}">
    @unless($onDark)
        <img src="{{ asset('brand/logo-light.png') }}" alt="{{ $alt }}" class="brand-logo__light">
    @endunless
    <img src="{{ asset('brand/logo-dark.png') }}" alt="{{ $onDark ? $alt : '' }}" class="brand-logo__dark">
</span>
