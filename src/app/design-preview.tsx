
import { useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BiduBrand, BiduHeading, BiduCard, BiduField, BiduTag, useBiduColors } from '../components/BiduUI';
import { BiduButton } from '../components/BiduButton';

export default function DesignPreview() {
  const c = useBiduColors();
  const [name, setName] = useState('');
  const [selected, setSelected] = useState(false);
  return <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
    <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
      <View style={s.content}>
        <BiduBrand />
        <BiduHeading title="Galeria de design" subtitle="Amostra visual • nenhuma informação é enviada." />
        <BiduCard>
          <BiduHeading title="Campos de formulário" />
          <BiduField label="Nome do pet" placeholder="Ex.: Luna" value={name} onChangeText={setName} hint="Exemplo de campo editável" />
          <BiduField label="Campo com erro" value="" editable={false} error="Preenchimento obrigatório (demonstração)" />
        </BiduCard>
        <BiduCard>
          <BiduHeading title="Botões e etiquetas" />
          <BiduButton label={selected ? 'Selecionado' : 'Selecionar exemplo'} onPress={() => setSelected(!selected)} />
          <BiduButton label="Limpar exemplo" secondary onPress={() => { setName(''); setSelected(false); }} />
          <BiduButton label="Indisponível" disabled onPress={() => {}} />
          <View style={s.row}><BiduTag label="Tutor" active={selected} /><BiduTag label="Cuidador" active={!selected} /></View>
        </BiduCard>
        <BiduCard>
          <BiduHeading title="Paleta de cores" />
          {(['background', 'backgroundElement', 'primary', 'text', 'textSecondary', 'border'] as const).map(key => <View key={key} style={s.row}>
            <View style={[s.swatch, { backgroundColor: c[key], borderColor: c.border }]} />
            <Text style={{ color: c.text, flex: 1 }}>{key} · {c[key]}</Text>
          </View>)}
        </BiduCard>
      </View>
    </ScrollView>
  </SafeAreaView>;
}
const s = StyleSheet.create({ scroll: { alignItems: 'center', padding: 20 }, content: { width: '100%', maxWidth: 640, gap: 20 }, row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' }, swatch: { width: 36, height: 36, borderRadius: 8, borderWidth: 1 } });
